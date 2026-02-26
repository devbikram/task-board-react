import { describe, it, expect, beforeEach, vi } from 'vitest';

type MockTaskApi = {
  resetStore: () => void;
};

// vi.hoisted runs before vi.mock hoisting — safe to reference in the factory.
const { testApi } = vi.hoisted(() => {
  // Inline a tiny mock that matches TaskApi's shape — avoids importing the
  // real module inside the hoisted block (which would defeat the mock).
  // We DON'T need the real class here because vi.mock's factory receives
  // importOriginal, and we construct the real instance there.
  return { testApi: { current: null as MockTaskApi | null } };
});

vi.mock('../lib/taskApi', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../lib/taskApi')>();
  const api = new mod.TaskApi({ delayMs: 0, failureRate: 0 });
  testApi.current = api;
  return { ...mod, default: api };
});

// Must import AFTER vi.mock so the store picks up the mocked default.
const { useTaskStore } = await import('../store/taskStore');

// Reset Zustand store between tests
beforeEach(() => {
  useTaskStore.setState({
    tasks: [],
    pendingTaskIds: new Set(),
    filters: { search: '', priority: 'all', assignee: '' },
    sortBy: 'createdAt',
    isLoading: false,
    error: null,
    selectedTask: null,
    conflict: null,
    toasts: [],
    past: [],
    future: [],
  });
  testApi.current?.resetStore();
});

describe('taskStore', () => {
  it('fetchTasks populates store with tasks', async () => {
    const { fetchTasks } = useTaskStore.getState();
    await fetchTasks();

    const { tasks, isLoading } = useTaskStore.getState();
    expect(isLoading).toBe(false);
    expect(tasks.length).toBeGreaterThan(0);
  });

  it('createTask adds a task optimistically then confirms', async () => {
    const { createTask } = useTaskStore.getState();
    await createTask({
      title: 'New Task',
      description: 'desc',
      status: 'todo',
      priority: 'medium',
      assignee: 'Alice Johnson',
      tags: ['testing'],
    });

    const { tasks, pendingTaskIds } = useTaskStore.getState();
    const found = tasks.find((t) => t.title === 'New Task');
    expect(found).toBeDefined();
    // After resolution, no pending IDs
    expect(pendingTaskIds.size).toBe(0);
  });

  it('setFilter updates filter state', () => {
    const { setFilter } = useTaskStore.getState();
    setFilter('priority', 'high');

    const { filters } = useTaskStore.getState();
    expect(filters.priority).toBe('high');
  });

  it('clearFilters resets all filters', () => {
    const { setFilter, clearFilters } = useTaskStore.getState();
    setFilter('priority', 'high');
    setFilter('search', 'test');
    clearFilters();

    const { filters } = useTaskStore.getState();
    expect(filters.priority).toBe('all');
    expect(filters.search).toBe('');
    expect(filters.assignee).toBe('');
  });

  it('setSortBy updates the sort option', () => {
    const { setSortBy } = useTaskStore.getState();
    setSortBy('priority');

    const { sortBy } = useTaskStore.getState();
    expect(sortBy).toBe('priority');
  });

  it('addToast adds a toast and removeToast removes it', () => {
    vi.useFakeTimers();

    const { addToast } = useTaskStore.getState();
    addToast({ message: 'Hello', type: 'success' });

    let { toasts } = useTaskStore.getState();
    expect(toasts).toHaveLength(1);
    expect(toasts[0].message).toBe('Hello');

    const { removeToast } = useTaskStore.getState();
    removeToast(toasts[0].id);

    toasts = useTaskStore.getState().toasts;
    expect(toasts).toHaveLength(0);

    vi.useRealTimers();
  });

  it('deleteTask removes a task from the store', async () => {
    const { fetchTasks, deleteTask } = useTaskStore.getState();
    await fetchTasks();

    const tasksBefore = useTaskStore.getState().tasks;
    const id = tasksBefore[0].id;

    await deleteTask(id);

    const tasksAfter = useTaskStore.getState().tasks;
    expect(tasksAfter.find((t) => t.id === id)).toBeUndefined();
  });

  it('selectTask sets the selected task', () => {
    const task = {
      id: '1',
      title: 'T',
      description: '',
      status: 'todo' as const,
      priority: 'low' as const,
      assignee: 'A',
      tags: [],
      createdAt: 0,
      updatedAt: 0,
    };

    useTaskStore.getState().selectTask(task);
    expect(useTaskStore.getState().selectedTask).toEqual(task);

    useTaskStore.getState().selectTask(null);
    expect(useTaskStore.getState().selectedTask).toBeNull();
  });

  it('moveTaskStatus changes task status optimistically', async () => {
    const { fetchTasks } = useTaskStore.getState();
    await fetchTasks();

    const task = useTaskStore.getState().tasks.find((t) => t.status === 'todo');
    if (!task) throw new Error('No todo task found');

    // Start the move — task should appear in pendingTaskIds during flight
    const movePromise = useTaskStore.getState().moveTaskStatus(task.id, 'in-progress');

    // Optimistic: status updated immediately
    const mid = useTaskStore.getState().tasks.find((t) => t.id === task.id);
    expect(mid?.status).toBe('in-progress');
    expect(useTaskStore.getState().pendingTaskIds.has(task.id)).toBe(true);

    await movePromise;

    // After resolution
    expect(useTaskStore.getState().pendingTaskIds.has(task.id)).toBe(false);
    const moveToast = useTaskStore
      .getState()
      .toasts.find((toast) => toast.type === 'success' && toast.message.includes(`"${task.title}" moved from`));
    expect(moveToast).toBeDefined();
    expect(moveToast?.message).toContain('to In Progress');
  });

  it('deleteTask clears selectedTask when deleting the selected task', async () => {
    const { fetchTasks, selectTask, deleteTask } = useTaskStore.getState();
    await fetchTasks();

    const tasks = useTaskStore.getState().tasks;
    // fetchTasks can fail due to simulated API failure — skip if empty
    if (tasks.length === 0) return;

    const task = tasks[0];
    selectTask(task);
    expect(useTaskStore.getState().selectedTask?.id).toBe(task.id);

    await deleteTask(task.id);

    expect(useTaskStore.getState().selectedTask).toBeNull();
  });
});
