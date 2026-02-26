import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  pickRandom,
  pickActor,
  generateExternalChange,
  describeChange,
  applyChangeToTask,
  applyExternalChange,
  EXTERNAL_ACTORS,
  type ExternalChangeEvent,
  type TaskFieldChange,
} from '../hooks/useRealtimeSimulation';
import { useTaskStore } from '../store/taskStore';
import type { Task } from '../types';

// ── Fixtures ────────────────────────────────────────────────────────

const sampleTask: Task = {
  id: 'task-1',
  title: 'Fix login bug',
  description: 'Login page throws 500',
  status: 'todo',
  priority: 'high',
  assignee: 'Alice Johnson',
  tags: ['bug'],
  createdAt: 1000,
  updatedAt: 1000,
};

const sampleTask2: Task = {
  id: 'task-2',
  title: 'Add dashboard',
  description: 'New analytics dashboard',
  status: 'in-progress',
  priority: 'medium',
  assignee: 'Bob Smith',
  tags: ['feature'],
  createdAt: 2000,
  updatedAt: 2000,
};

function resetStore(overrides: Partial<ReturnType<typeof useTaskStore.getState>> = {}) {
  useTaskStore.setState({
    tasks: [sampleTask, sampleTask2],
    pendingTaskIds: new Set<string>(),
    filters: { search: '', priority: 'all', assignee: '' },
    sortBy: 'createdAt',
    isLoading: false,
    error: null,
    selectedTask: null,
    conflict: null,
    toasts: [],
    ...overrides,
  });
}

// ── Setup / teardown ────────────────────────────────────────────────

beforeEach(() => {
  vi.useFakeTimers();
  resetStore();
});

afterEach(() => {
  vi.useRealTimers();
});

// ── pickRandom ──────────────────────────────────────────────────────

describe('pickRandom', () => {
  it('returns an element from the array', () => {
    const arr = [1, 2, 3, 4];
    const result = pickRandom(arr);
    expect(arr).toContain(result);
  });
});

// ── pickActor ───────────────────────────────────────────────────────

describe('pickActor', () => {
  it('returns one of the EXTERNAL_ACTORS', () => {
    const actor = pickActor();
    expect(EXTERNAL_ACTORS).toContain(actor);
  });
});

// ── generateExternalChange ──────────────────────────────────────────

describe('generateExternalChange', () => {
  it('returns null for empty task list', () => {
    expect(generateExternalChange([])).toBeNull();
  });

  it('returns null when all tasks are excluded', () => {
    const excluded = new Set(['task-1', 'task-2']);
    expect(generateExternalChange([sampleTask, sampleTask2], excluded)).toBeNull();
  });

  it('returns a valid ExternalChangeEvent', () => {
    const event = generateExternalChange([sampleTask]);
    expect(event).not.toBeNull();
    expect(event!.taskId).toBe('task-1');
    expect(event!.id).toMatch(/^ext-/);
    expect(EXTERNAL_ACTORS).toContain(event!.actor);
    expect(['status', 'priority', 'title']).toContain(event!.changes.field);
  });

  it('skips excluded task IDs', () => {
    const excluded = new Set(['task-1']);
    const event = generateExternalChange([sampleTask, sampleTask2], excluded);
    expect(event).not.toBeNull();
    expect(event!.taskId).toBe('task-2');
  });

  it('generates a status change (low roll)', () => {
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.0)   // pickRandom(eligible) → task
      .mockReturnValueOnce(0.0)   // pickActor()
      .mockReturnValueOnce(0.1)   // roll < 0.4 → status
      .mockReturnValueOnce(0.0)   // pickRandom(otherStatuses)
      .mockReturnValueOnce(0.0)   // id entropy
      ;
    const event = generateExternalChange([sampleTask]);
    expect(event!.changes.field).toBe('status');
    expect(event!.changes.oldValue).toBe('todo');
    expect(event!.changes.newValue).not.toBe('todo');
  });

  it('generates a priority change (mid roll)', () => {
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.0)   // pickRandom(eligible) → task
      .mockReturnValueOnce(0.0)   // pickActor()
      .mockReturnValueOnce(0.5)   // roll → priority (0.4 ≤ roll < 0.7)
      .mockReturnValueOnce(0.0)   // pickRandom(otherPriorities)
      .mockReturnValueOnce(0.0)   // id entropy
      ;
    const event = generateExternalChange([sampleTask]);
    expect(event!.changes.field).toBe('priority');
    expect(event!.changes.oldValue).toBe('high');
    expect(event!.changes.newValue).not.toBe('high');
  });

  it('generates a title change (high roll)', () => {
    vi.spyOn(Math, 'random')
      .mockReturnValueOnce(0.0)   // pickRandom(eligible) → task
      .mockReturnValueOnce(0.0)   // pickActor()
      .mockReturnValueOnce(0.8)   // roll → title (≥ 0.7)
      .mockReturnValueOnce(0.0)   // pickRandom(TITLE_PREFIXES)
      .mockReturnValueOnce(0.0)   // id entropy
      ;
    const event = generateExternalChange([sampleTask]);
    expect(event!.changes.field).toBe('title');
    expect(event!.changes.newValue).toMatch(/^\[.*?\]/);
  });
});

// ── describeChange ──────────────────────────────────────────────────

describe('describeChange', () => {
  const base: Omit<ExternalChangeEvent, 'changes'> = {
    id: 'ext-1',
    taskId: 'task-1',
    actor: 'Sarah Chen',
    timestamp: Date.now(),
  };

  it('describes a status change', () => {
    const msg = describeChange({
      ...base,
      changes: { field: 'status', oldValue: 'todo', newValue: 'done' },
    });
    expect(msg).toContain('Sarah Chen');
    expect(msg).toContain('Done');
  });

  it('describes a priority change', () => {
    const msg = describeChange({
      ...base,
      changes: { field: 'priority', oldValue: 'low', newValue: 'high' },
    });
    expect(msg).toContain('priority');
    expect(msg).toContain('high');
  });

  it('describes a title change', () => {
    const msg = describeChange({
      ...base,
      changes: { field: 'title', oldValue: 'Old', newValue: '[URGENT] Old' },
    });
    expect(msg).toContain('renamed');
  });
});

// ── applyChangeToTask ───────────────────────────────────────────────

describe('applyChangeToTask', () => {
  it('applies a status change', () => {
    const changes: TaskFieldChange = { field: 'status', oldValue: 'todo', newValue: 'done' };
    const result = applyChangeToTask(sampleTask, changes);
    expect(result.status).toBe('done');
    expect(result.updatedAt).toBeGreaterThan(sampleTask.updatedAt);
    // Original unchanged
    expect(sampleTask.status).toBe('todo');
  });

  it('applies a priority change', () => {
    const changes: TaskFieldChange = { field: 'priority', oldValue: 'high', newValue: 'low' };
    const result = applyChangeToTask(sampleTask, changes);
    expect(result.priority).toBe('low');
  });

  it('applies a title change', () => {
    const changes: TaskFieldChange = { field: 'title', oldValue: 'Fix login bug', newValue: '[URGENT] Fix login bug' };
    const result = applyChangeToTask(sampleTask, changes);
    expect(result.title).toBe('[URGENT] Fix login bug');
  });
});

// ── applyExternalChange — reconciliation ────────────────────────────

describe('applyExternalChange', () => {
  const makeEvent = (overrides: Partial<ExternalChangeEvent> = {}): ExternalChangeEvent => ({
    id: 'ext-test',
    taskId: 'task-1',
    actor: 'Sarah Chen',
    timestamp: Date.now(),
    changes: { field: 'priority', oldValue: 'high', newValue: 'low' },
    ...overrides,
  });

  it('applies change to a non-edited, non-pending task and shows info toast', () => {
    const result = applyExternalChange(makeEvent());
    expect(result).toBe('applied');

    const state = useTaskStore.getState();
    const task = state.tasks.find((t) => t.id === 'task-1');
    expect(task!.priority).toBe('low');
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].type).toBe('info');
  });

  it('skips tasks with pending optimistic operations', () => {
    resetStore({ pendingTaskIds: new Set(['task-1']) });
    const result = applyExternalChange(makeEvent());
    expect(result).toBe('skipped');

    // Task unchanged
    const task = useTaskStore.getState().tasks.find((t) => t.id === 'task-1');
    expect(task!.priority).toBe('high');
    // No toasts
    expect(useTaskStore.getState().toasts).toHaveLength(0);
  });

  it('skips unknown task IDs', () => {
    const result = applyExternalChange(makeEvent({ taskId: 'unknown' }));
    expect(result).toBe('skipped');
  });

  it('flags conflict when task is being edited (selectedTask)', () => {
    resetStore({ selectedTask: sampleTask });
    const result = applyExternalChange(makeEvent());
    expect(result).toBe('conflict');

    const state = useTaskStore.getState();
    // Task should NOT be updated in the store
    const task = state.tasks.find((t) => t.id === 'task-1');
    expect(task!.priority).toBe('high');
    // Conflict should be set
    expect(state.conflict).not.toBeNull();
    expect(state.conflict!.actor).toBe('Sarah Chen');
    expect(state.conflict!.externalTask.priority).toBe('low');
    // baseTask and detectedAt should be present
    expect(state.conflict!.baseTask).toEqual(sampleTask);
    expect(state.conflict!.detectedAt).toBeGreaterThan(0);
    // Warning toast
    expect(state.toasts).toHaveLength(1);
    expect(state.toasts[0].type).toBe('warning');
    expect(state.toasts[0].message).toContain('Sarah Chen');
  });

  it('does not flag conflict for a different edited task', () => {
    resetStore({ selectedTask: sampleTask2 });
    const result = applyExternalChange(makeEvent({ taskId: 'task-1' }));
    expect(result).toBe('applied');
    expect(useTaskStore.getState().conflict).toBeNull();
  });
});

// ── resolveConflict ─────────────────────────────────────────────────

describe('resolveConflict', () => {
  const externalTask: Task = { ...sampleTask, priority: 'low', updatedAt: 9999 };

  beforeEach(() => {
    resetStore({
      selectedTask: sampleTask,
      conflict: {
        baseTask: sampleTask,
        externalTask,
        actor: 'Sarah Chen',
        description: 'Sarah Chen changed a task\'s priority to low',
        detectedAt: Date.now(),
      },
    });
  });

  it('accept-theirs applies external version and updates selectedTask', () => {
    useTaskStore.getState().resolveConflict('accept-theirs');
    const state = useTaskStore.getState();

    // Task in store should match external version
    const task = state.tasks.find((t) => t.id === 'task-1');
    expect(task!.priority).toBe('low');
    expect(task!.updatedAt).toBe(9999);
    // selectedTask updated so the form will re-render
    expect(state.selectedTask!.priority).toBe('low');
    // Conflict cleared
    expect(state.conflict).toBeNull();
  });

  it('keep-mine dismisses conflict without changing the task', () => {
    useTaskStore.getState().resolveConflict('keep-mine');
    const state = useTaskStore.getState();

    // Task unchanged
    const task = state.tasks.find((t) => t.id === 'task-1');
    expect(task!.priority).toBe('high');
    // selectedTask unchanged
    expect(state.selectedTask!.priority).toBe('high');
    // Conflict cleared
    expect(state.conflict).toBeNull();
  });

  it('no-ops when there is no conflict', () => {
    resetStore({ conflict: null });
    useTaskStore.getState().resolveConflict('accept-theirs');
    // Nothing should change
    expect(useTaskStore.getState().conflict).toBeNull();
  });
});
