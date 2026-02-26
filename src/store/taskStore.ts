import { create } from 'zustand';
import type {
  Task,
  TaskUpdatePayload,
  HistoryEntry,
  HistorySlice,
  TaskStore,
  Toast,
} from '../types';
import taskApi from '../lib/taskApi';
import { describeTaskChange } from '../utils/historyLabels';
import {
  COLUMNS,
  formatMoveFailed,
  formatMoveSuccess,
  formatRedoFailed,
  formatRedoSuccess,
  formatUndoFailed,
  formatUndoSuccess,
  TASK_STORE_DEFAULT_ERROR_MESSAGE,
  TASK_STORE_DEFAULT_FILTERS,
  TASK_STORE_FETCH_RETRY_ATTEMPTS,
  TASK_STORE_FETCH_RETRY_DELAY_MS,
  TASK_STORE_MAX_HISTORY,
  TASK_STORE_TOAST_AUTO_DISMISS_MS,
  STORE_MESSAGES,
} from '../constants';

let toastSeq = 0;

/** Timer handles for toast auto-dismiss, keyed by toast id. */
const toastTimers = new Map<string, ReturnType<typeof setTimeout>>();

let historySeq = 0;

/** Pending-operation ref counts per task id. */
const pendingCounts = new Map<string, number>();

/** Latest mutation sequence per task id (used to ignore stale responses). */
const latestMutationSeq = new Map<string, number>();
let mutationSeq = 0;

function toErrorMessage(error: unknown, fallback = TASK_STORE_DEFAULT_ERROR_MESSAGE): string {
  if (error instanceof Error && error.message.trim()) return error.message;
  return fallback;
}

/**
 * Starts a new mutation sequence for one task.
 *
 * Why: sequence tracking lets the store ignore stale async responses that
 * return out of order when users trigger rapid successive updates.
 */
function beginMutation(taskId: string): number {
  const opId = ++mutationSeq;
  latestMutationSeq.set(taskId, opId);
  return opId;
}

/**
 * Checks whether an async response still corresponds to the latest task mutation.
 *
 * Why: applying only the newest response prevents old network results from
 * overwriting newer optimistic or confirmed task state.
 */
function isLatestMutation(taskId: string, opId: number): boolean {
  return latestMutationSeq.get(taskId) === opId;
}

function reinsertAt(tasks: Task[], task: Task, index: number): Task[] {
  const safeIndex = Math.max(0, Math.min(index, tasks.length));
  return [...tasks.slice(0, safeIndex), task, ...tasks.slice(safeIndex)];
}

function toTaskUpdatePayload(task: Task): TaskUpdatePayload {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    assignee: task.assignee,
    tags: task.tags,
  };
}

/**
 * Replaces one task by id while preserving list order.
 *
 * Why: map-based replacement avoids index bookkeeping and keeps optimistic
 * patch operations simple across create/update/undo/redo flows.
 */
function replaceTaskById(tasks: Task[], taskId: string, nextTask: Task): Task[] {
  return tasks.map((task) => (task.id === taskId ? nextTask : task));
}

function removeTaskById(tasks: Task[], taskId: string): Task[] {
  return tasks.filter((task) => task.id !== taskId);
}

function restoreDeletedTask(tasks: Task[], task: Task, index: number, latest: boolean): Task[] {
  return latest ? reinsertAt(tasks, task, index) : tasks;
}

/** Return a new Set with `id` added */
const addPending = (prev: Set<string>, id: string) => {
  pendingCounts.set(id, (pendingCounts.get(id) ?? 0) + 1);
  const next = new Set(prev);
  next.add(id);
  return next;
};

/** Return a new Set with `id` removed */
const removePending = (prev: Set<string>, id: string) => {
  const nextCount = (pendingCounts.get(id) ?? 0) - 1;
  if (nextCount <= 0) {
    pendingCounts.delete(id);
  } else {
    pendingCounts.set(id, nextCount);
  }

  const next = new Set(prev);
  if (!pendingCounts.has(id)) next.delete(id);
  return next;
};

type TaskMutationResult = Awaited<ReturnType<typeof taskApi.updateTask>>;

type RunTaskPatchMutationOptions = {
  id: string;
  previous: Task;
  optimisticTask: Task;
  request: () => Promise<TaskMutationResult>;
  failureFallback: string;
  formatFailureMessage?: (message: string) => string;
};

type TaskPatchMutationOutcome = {
  latest: boolean;
  success: boolean;
  data?: Task;
};

type HistoryTransitionConfig = {
  blockedPendingMessage: string;
  blockedDeletedMessage: string;
  fallbackErrorMessage: string;
  getSource: (state: TaskStore) => HistoryEntry[];
  popSource: (state: TaskStore) => Partial<HistorySlice>;
  restoreSource: (state: TaskStore, entry: HistoryEntry) => Partial<HistorySlice>;
  pushTarget: (state: TaskStore, entry: HistoryEntry) => Partial<HistorySlice>;
  getAppliedTask: (entry: HistoryEntry) => Task;
  formatSuccessMessage: (label: string) => string;
  formatFailureMessage: (message: string) => string;
};

export const useTaskStore = create<TaskStore>((set, get) => {
  const notify = (type: Toast['type'], message: string) => {
    get().addToast({ type, message });
  };

  const runTaskPatchMutation = async ({
    id,
    previous,
    optimisticTask,
    request,
    failureFallback,
    formatFailureMessage,
  }: RunTaskPatchMutationOptions): Promise<TaskPatchMutationOutcome> => {
    const opId = beginMutation(id);

    set((s) => ({
      tasks: replaceTaskById(s.tasks, id, optimisticTask),
      pendingTaskIds: addPending(s.pendingTaskIds, id),
    }));

    try {
      const result = await request();
      const latest = isLatestMutation(id, opId);

      if (result.success) {
        set((s) => ({
          tasks: latest ? replaceTaskById(s.tasks, id, result.data) : s.tasks,
          pendingTaskIds: removePending(s.pendingTaskIds, id),
        }));
        return { latest, success: true, data: result.data };
      }

      const message = formatFailureMessage ? formatFailureMessage(result.error) : result.error;
      set((s) => ({
        tasks: latest ? replaceTaskById(s.tasks, id, previous) : s.tasks,
        pendingTaskIds: removePending(s.pendingTaskIds, id),
      }));
      if (latest) notify('error', message);
      return { latest, success: false };
    } catch (error) {
      const latest = isLatestMutation(id, opId);
      const message = toErrorMessage(error, failureFallback);
      set((s) => ({
        tasks: latest ? replaceTaskById(s.tasks, id, previous) : s.tasks,
        pendingTaskIds: removePending(s.pendingTaskIds, id),
      }));
      if (latest) notify('error', message);
      return { latest, success: false };
    }
  };

  const runHistoryTransition = async ({
    blockedPendingMessage,
    blockedDeletedMessage,
    fallbackErrorMessage,
    getSource,
    popSource,
    restoreSource,
    pushTarget,
    getAppliedTask,
    formatSuccessMessage,
    formatFailureMessage,
  }: HistoryTransitionConfig): Promise<void> => {
    const state = get();
    const { tasks, pendingTaskIds } = state;
    const source = getSource(state);
    if (source.length === 0) return;

    const entry = source[source.length - 1];

    if (pendingTaskIds.has(entry.taskId)) {
      notify('warning', blockedPendingMessage);
      return;
    }

    const current = tasks.find((task) => task.id === entry.taskId);
    if (!current) {
      set((state) => ({ ...popSource(state) }));
      notify('warning', blockedDeletedMessage);
      return;
    }

    const opId = beginMutation(entry.taskId);
    const appliedTask = getAppliedTask(entry);
    const optimisticTask: Task = { ...appliedTask, updatedAt: Date.now() };

    set((state) => ({
      ...popSource(state),
      tasks: replaceTaskById(state.tasks, entry.taskId, optimisticTask),
      pendingTaskIds: addPending(state.pendingTaskIds, entry.taskId),
      ...(state.selectedTask?.id === entry.taskId ? { selectedTask: optimisticTask } : {}),
    }));

    try {
      const result = await taskApi.updateTask(toTaskUpdatePayload(appliedTask));
      const latest = isLatestMutation(entry.taskId, opId);

      if (result.success) {
        set((state) => ({
          tasks: latest ? replaceTaskById(state.tasks, entry.taskId, result.data) : state.tasks,
          pendingTaskIds: removePending(state.pendingTaskIds, entry.taskId),
          ...(latest ? pushTarget(state, entry) : {}),
          ...(latest && state.selectedTask?.id === entry.taskId
            ? { selectedTask: result.data }
            : {}),
        }));
        if (latest) notify('info', formatSuccessMessage(entry.label));
        return;
      }

      set((state) => ({
        tasks: latest ? replaceTaskById(state.tasks, entry.taskId, current) : state.tasks,
        pendingTaskIds: removePending(state.pendingTaskIds, entry.taskId),
        ...(latest ? restoreSource(state, entry) : {}),
        ...(latest && state.selectedTask?.id === entry.taskId ? { selectedTask: current } : {}),
      }));
      if (latest) notify('error', formatFailureMessage(result.error));
    } catch (error) {
      const latest = isLatestMutation(entry.taskId, opId);
      const message = toErrorMessage(error, fallbackErrorMessage);
      set((state) => ({
        tasks: latest ? replaceTaskById(state.tasks, entry.taskId, current) : state.tasks,
        pendingTaskIds: removePending(state.pendingTaskIds, entry.taskId),
        ...(latest ? restoreSource(state, entry) : {}),
        ...(latest && state.selectedTask?.id === entry.taskId ? { selectedTask: current } : {}),
      }));
      if (latest) notify('error', message);
    }
  };

  return {
    // Initial state
    tasks: [],
    pendingTaskIds: new Set(),
    isLoading: false,
    error: null,
    selectedTask: null,
    conflict: null,
    filters: { ...TASK_STORE_DEFAULT_FILTERS },
    sortBy: 'createdAt',
    toasts: [],
    past: [],
    future: [],

    // Task actions

    fetchTasks: async () => {
      // Avoid overlapping fetches.
      if (get().isLoading) return;
      set({ isLoading: true, error: null });

      // Retry transient failures before showing an error.
      let lastError: string = STORE_MESSAGES.fetchFailed;

      try {
        for (let attempt = 1; attempt <= TASK_STORE_FETCH_RETRY_ATTEMPTS; attempt++) {
          const result = await taskApi.fetchTasks();

          if (result.success) {
            set({ tasks: result.data, error: null });
            return;
          }

          lastError = result.error ?? lastError;

          // Wait before the next retry (except the final attempt).
          if (attempt < TASK_STORE_FETCH_RETRY_ATTEMPTS) {
            await new Promise((resolve) => setTimeout(resolve, TASK_STORE_FETCH_RETRY_DELAY_MS));
          }
        }

        // Retries exhausted.
        set({ error: lastError });
        notify('error', lastError);
      } catch (error) {
        const message = toErrorMessage(error, STORE_MESSAGES.fetchFailed);
        set({ error: message });
        notify('error', message);
      } finally {
        set({ isLoading: false });
      }
    },

    createTask: async (input) => {
      const tempId = `temp-${Date.now()}`;
      const now = Date.now();

      // Optimistic insert.
      const optimistic: Task = { ...input, id: tempId, createdAt: now, updatedAt: now };
      set((s) => ({
        tasks: [...s.tasks, optimistic],
        pendingTaskIds: addPending(s.pendingTaskIds, tempId),
      }));

      try {
        const result = await taskApi.createTask(input);

        if (result.success) {
          set((s) => ({
            tasks: replaceTaskById(s.tasks, tempId, result.data),
          }));
          notify('success', STORE_MESSAGES.createSuccess);
          return true;
        }

        set((s) => ({ tasks: removeTaskById(s.tasks, tempId) }));
        notify('error', result.error);
        return false;
      } catch (error) {
        const message = toErrorMessage(error, STORE_MESSAGES.createFailed);
        set((s) => ({ tasks: removeTaskById(s.tasks, tempId) }));
        notify('error', message);
        return false;
      } finally {
        set((s) => ({ pendingTaskIds: removePending(s.pendingTaskIds, tempId) }));
      }
    },

    updateTask: async (input) => {
      const prev = get().tasks.find((t) => t.id === input.id);
      if (!prev) return false;

      const optimisticTask: Task = { ...prev, ...input, updatedAt: Date.now() };

      const result = await runTaskPatchMutation({
        id: input.id,
        previous: prev,
        optimisticTask,
        request: () => taskApi.updateTask(input),
        failureFallback: STORE_MESSAGES.updateFailed,
      });

      if (result.success && result.latest && result.data) {
        get().pushHistory({
          taskId: input.id,
          label: describeTaskChange(prev, result.data),
          before: prev,
          after: result.data,
        });
      }

      return result.success && result.latest;
    },

    deleteTask: async (id) => {
      // Capture only deleted task state so rollback stays merge-safe.
      const taskToDelete = get().tasks.find((t) => t.id === id);
      if (!taskToDelete) return false;
      const originalIndex = get().tasks.findIndex((t) => t.id === id);
      const opId = beginMutation(id);

      // Optimistic removal.
      set((s) => ({
        tasks: removeTaskById(s.tasks, id),
        pendingTaskIds: addPending(s.pendingTaskIds, id),
        // Close the edit modal when deleting its task.
        selectedTask: s.selectedTask?.id === id ? null : s.selectedTask,
      }));

      try {
        const result = await taskApi.deleteTask(id);
        const latest = isLatestMutation(id, opId);

        if (result.success) {
          set((s) => ({ pendingTaskIds: removePending(s.pendingTaskIds, id) }));
          if (latest) notify('success', STORE_MESSAGES.deleteSuccess);
          return latest;
        }

        set((s) => ({
          tasks: restoreDeletedTask(s.tasks, taskToDelete, originalIndex, latest),
          pendingTaskIds: removePending(s.pendingTaskIds, id),
        }));
        if (latest) notify('error', result.error);
        return false;
      } catch (error) {
        const latest = isLatestMutation(id, opId);
        const message = toErrorMessage(error, STORE_MESSAGES.deleteFailed);
        set((s) => ({
          tasks: restoreDeletedTask(s.tasks, taskToDelete, originalIndex, latest),
          pendingTaskIds: removePending(s.pendingTaskIds, id),
        }));
        if (latest) notify('error', message);
        return false;
      }
    },

    moveTaskStatus: async (id, newStatus) => {
      const prev = get().tasks.find((t) => t.id === id);
      if (!prev || prev.status === newStatus) return false;

      const optimisticTask: Task = { ...prev, status: newStatus, updatedAt: Date.now() };

      const result = await runTaskPatchMutation({
        id,
        previous: prev,
        optimisticTask,
        request: () => taskApi.moveTask(id, newStatus),
        failureFallback: STORE_MESSAGES.moveFailed,
        formatFailureMessage: formatMoveFailed,
      });

      if (result.success && result.latest && result.data) {
        const movedTask = result.data;
        const fromStatusTitle = COLUMNS.find((column) => column.id === prev.status)?.title ?? prev.status;
        const toStatusTitle = COLUMNS.find((column) => column.id === movedTask.status)?.title ?? movedTask.status;

        get().pushHistory({
          taskId: id,
          label: describeTaskChange(prev, movedTask),
          before: prev,
          after: movedTask,
        });
        notify('success', formatMoveSuccess(movedTask.title, fromStatusTitle, toStatusTitle));
      }

      return result.success && result.latest;
    },

    // Selection

    selectTask: (task) => set({ selectedTask: task }),

    // Filters

    setFilter: (key, value) => {
      set((s) => ({ filters: { ...s.filters, [key]: value } }));
    },

    setSortBy: (sort) => set({ sortBy: sort }),

    clearFilters: () => set({ filters: { ...TASK_STORE_DEFAULT_FILTERS } }),

    // Toasts

    addToast: (toast) => {
      const id = `toast-${++toastSeq}`;
      set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
      // Keep timer handle so manual dismiss can cancel auto-dismiss.
      const handle = setTimeout(() => {
        get().removeToast(id);
        toastTimers.delete(id);
      }, TASK_STORE_TOAST_AUTO_DISMISS_MS);
      toastTimers.set(id, handle);
    },

    removeToast: (id) => {
      // Cancel pending auto-dismiss on manual close.
      const handle = toastTimers.get(id);
      if (handle !== undefined) {
        clearTimeout(handle);
        toastTimers.delete(id);
      }
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    },

    // Conflict resolution

    setConflict: (conflict) => set({ conflict }),

    resolveConflict: (resolution) => {
      const conflict = get().conflict;
      if (!conflict) return;

      if (resolution === 'accept-theirs') {
        // Functional update avoids stale read/write ordering.
        set((s) => ({
          tasks: replaceTaskById(s.tasks, conflict.externalTask.id, conflict.externalTask),
          selectedTask: conflict.externalTask,
          conflict: null,
        }));
      } else {
        // Keep local edits and dismiss conflict.
        set({ conflict: null });
      }
    },

    // History

    pushHistory: (entry) => {
      const id = `history-${++historySeq}`;
      const newEntry: HistoryEntry = { ...entry, id, timestamp: Date.now() };

      set((s) => ({
        // Keep only the most recent history entries.
        past: [...s.past.slice(-(TASK_STORE_MAX_HISTORY - 1)), newEntry],
        // Any new action clears redo history.
        future: [],
      }));
    },

    undo: async () => {
      await runHistoryTransition({
        blockedPendingMessage: STORE_MESSAGES.undoBlockedPending,
        blockedDeletedMessage: STORE_MESSAGES.undoBlockedDeleted,
        fallbackErrorMessage: STORE_MESSAGES.undoFailed,
        getSource: (state) => state.past,
        popSource: (state) => ({ past: state.past.slice(0, -1) }),
        restoreSource: (state, entry) => ({ past: [...state.past, entry] }),
        pushTarget: (state, entry) => ({ future: [...state.future, entry] }),
        getAppliedTask: (entry) => entry.before,
        formatSuccessMessage: formatUndoSuccess,
        formatFailureMessage: formatUndoFailed,
      });
    },

    redo: async () => {
      await runHistoryTransition({
        blockedPendingMessage: STORE_MESSAGES.redoBlockedPending,
        blockedDeletedMessage: STORE_MESSAGES.redoBlockedDeleted,
        fallbackErrorMessage: STORE_MESSAGES.redoFailed,
        getSource: (state) => state.future,
        popSource: (state) => ({ future: state.future.slice(0, -1) }),
        restoreSource: (state, entry) => ({ future: [...state.future, entry] }),
        pushTarget: (state, entry) => ({
          past: [...state.past.slice(-(TASK_STORE_MAX_HISTORY - 1)), entry],
        }),
        getAppliedTask: (entry) => entry.after,
        formatSuccessMessage: formatRedoSuccess,
        formatFailureMessage: formatRedoFailed,
      });
    },

    clearHistory: () => set({ past: [], future: [] }),
  };
});

// Atomic selectors

export const selectTasks = (s: TaskStore) => s.tasks;
export const selectFilters = (s: TaskStore) => s.filters;
export const selectSortBy = (s: TaskStore) => s.sortBy;
export const selectIsLoading = (s: TaskStore) => s.isLoading;
export const selectError = (s: TaskStore) => s.error;
export const selectToasts = (s: TaskStore) => s.toasts;
export const selectSelectedTask = (s: TaskStore) => s.selectedTask;
export const selectPendingTaskIds = (s: TaskStore) => s.pendingTaskIds;
export const selectConflict = (s: TaskStore) => s.conflict;

// History selectors
export const selectPast = (s: TaskStore) => s.past;
export const selectFuture = (s: TaskStore) => s.future;
export const selectCanUndo = (s: TaskStore) => s.past.length > 0;
export const selectCanRedo = (s: TaskStore) => s.future.length > 0;
/** Label for the next undo action, or null if nothing to undo. */
export const selectUndoLabel = (s: TaskStore) =>
  s.past.length > 0 ? s.past[s.past.length - 1].label : null;
/** Label for the next redo action, or null if nothing to redo. */
export const selectRedoLabel = (s: TaskStore) =>
  s.future.length > 0 ? s.future[s.future.length - 1].label : null;
