import { useEffect, useRef, useCallback } from 'react';
import type { Task, TaskStatus, TaskPriority } from '../types';
import type {
  ApplyResult,
  ExternalChangeEvent,
  RealtimeSimulationOptions,
  TaskFieldChange,
} from '../types';
import {
  COLUMNS,
  DND_COLUMN_STATUSES,
  REALTIME_DEFAULT_MAX_INTERVAL_MS,
  REALTIME_DEFAULT_MIN_INTERVAL_MS,
  REALTIME_EDITING_CONFLICT_WARNING_SUFFIX,
  REALTIME_EVENT_ID_PREFIX,
  REALTIME_EXTERNAL_ACTORS,
  REALTIME_PRIORITY_CHANGE_THRESHOLD,
  REALTIME_PRIORITY_VALUES,
  REALTIME_STATUS_CHANGE_THRESHOLD,
  REALTIME_TITLE_PREFIXES,
} from '../constants';
import { useTaskStore } from '../store/taskStore';

export type {
  ApplyResult,
  ExternalChangeEvent,
  RealtimeSimulationOptions,
  TaskFieldChange,
};

export const EXTERNAL_ACTORS = REALTIME_EXTERNAL_ACTORS;

const STATUSES: readonly TaskStatus[] = DND_COLUMN_STATUSES;
const PRIORITIES: readonly TaskPriority[] = REALTIME_PRIORITY_VALUES;

/**
 * Returns a random element from a readonly array.
 *
 * Why: centralizing randomness keeps event-generation behavior consistent and test seams explicit.
 */
export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Selects one external actor identity for a synthetic event.
 *
 * Why: actor attribution helps users distinguish local edits from simulated collaboration changes.
 */
export function pickActor(): string {
  return pickRandom(EXTERNAL_ACTORS);
}

/**
 * Builds one synthetic external task mutation event.
 *
 * Why: generating realistic out-of-band updates lets the UI exercise conflict
 * handling and realtime feedback paths without a live backend stream.
 */
export function generateExternalChange(
  tasks: readonly Task[],
  excludeIds: Set<string> = new Set(),
): ExternalChangeEvent | null {
  const eligible = tasks.filter((t) => !excludeIds.has(t.id));
  if (eligible.length === 0) return null;

  const task = pickRandom(eligible);
  const actor = pickActor();
  const roll = Math.random();

  let changes: TaskFieldChange;

  if (roll < REALTIME_STATUS_CHANGE_THRESHOLD) {
    const otherStatuses = STATUSES.filter((s) => s !== task.status);
    const newStatus = pickRandom(otherStatuses);
    changes = { field: 'status', oldValue: task.status, newValue: newStatus };
  } else if (roll < REALTIME_PRIORITY_CHANGE_THRESHOLD) {
    const otherPriorities = PRIORITIES.filter((p) => p !== task.priority);
    const newPriority = pickRandom(otherPriorities);
    changes = { field: 'priority', oldValue: task.priority, newValue: newPriority };
  } else {
    const prefix = pickRandom(REALTIME_TITLE_PREFIXES);
    const cleanTitle = task.title.replace(/^\[.*?\]\s*/, '');
    const newTitle = `${prefix} ${cleanTitle}`;
    changes = { field: 'title', oldValue: task.title, newValue: newTitle };
  }

  return {
    id: `${REALTIME_EVENT_ID_PREFIX}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    taskId: task.id,
    actor,
    timestamp: Date.now(),
    changes,
  };
}

/**
 * Formats a user-facing description for a simulated external change.
 *
 * Why: concise summaries are reused in toasts and conflict context to explain what happened.
 */
export function describeChange(event: ExternalChangeEvent): string {
  const { actor, changes } = event;
  switch (changes.field) {
    case 'status': {
      const col = COLUMNS.find((c) => c.id === changes.newValue);
      return `${actor} moved a task to ${col?.title ?? changes.newValue}`;
    }
    case 'priority':
      return `${actor} changed a task's priority to ${changes.newValue}`;
    case 'title':
      return `${actor} renamed a task`;
  }
}

/**
 * Applies one field mutation to a task snapshot and refreshes `updatedAt`.
 *
 * Why: keeping update stamping here ensures all synthetic mutations follow the same timing semantics.
 */
export function applyChangeToTask(task: Task, changes: TaskFieldChange): Task {
  const updated: Task = { ...task, updatedAt: Date.now() };
  switch (changes.field) {
    case 'status':
      updated.status = changes.newValue as TaskStatus;
      break;
    case 'priority':
      updated.priority = changes.newValue as TaskPriority;
      break;
    case 'title':
      updated.title = changes.newValue;
      break;
  }
  return updated;
}

/**
 * Reconciles an external change against local pending/editing state.
 *
 * Why: this gates conflict creation and stale-update suppression in one place,
 * so UI consumers receive consistent outcomes (`applied`, `conflict`, `skipped`).
 */
export function applyExternalChange(event: ExternalChangeEvent): ApplyResult {
  const state = useTaskStore.getState();
  const { tasks, pendingTaskIds, selectedTask } = state;

  const task = tasks.find((t) => t.id === event.taskId);
  if (!task) return 'skipped';

  if (pendingTaskIds.has(event.taskId)) return 'skipped';

  const updatedTask = applyChangeToTask(task, event.changes);
  const description = describeChange(event);

  if (selectedTask?.id === event.taskId) {
    state.setConflict({
      baseTask: task,
      externalTask: updatedTask,
      actor: event.actor,
      description,
      detectedAt: Date.now(),
    });
    state.addToast({
      message: `${event.actor} ${REALTIME_EDITING_CONFLICT_WARNING_SUFFIX}`,
      type: 'warning',
    });
    return 'conflict';
  }

  useTaskStore.setState((s) => ({
    tasks: s.tasks.map((t) => (t.id === event.taskId ? updatedTask : t)),
  }));
  state.addToast({ message: description, type: 'info' });
  return 'applied';
}

/**
 * Starts and maintains the synthetic realtime-change timer loop.
 *
 * Why: randomized intervals emulate non-deterministic collaborator activity
 * while keeping simulation controls (`enabled`, min/max interval) explicit.
 */
export function useRealtimeSimulation(options: RealtimeSimulationOptions = {}) {
  const {
    minInterval = REALTIME_DEFAULT_MIN_INTERVAL_MS,
    maxInterval = REALTIME_DEFAULT_MAX_INTERVAL_MS,
    enabled = true,
  } = options;

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tick = useCallback(() => {
    const { tasks, pendingTaskIds } = useTaskStore.getState();
    const event = generateExternalChange(tasks, pendingTaskIds);
    if (event) {
      applyExternalChange(event);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const schedule = () => {
      const delay = minInterval + Math.random() * (maxInterval - minInterval);
      timerRef.current = setTimeout(() => {
        tick();
        schedule();
      }, delay);
    };

    schedule();

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [enabled, minInterval, maxInterval, tick]);
}
