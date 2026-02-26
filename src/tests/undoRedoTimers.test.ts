/**
 * Undo/redo history — deterministic timer tests.
 *
 * These tests complement the existing `undoRedo.test.ts` (which uses
 * zero-delay API) by introducing a **real delay** + `vi.useFakeTimers()`
 * so we can assert intermediate states (optimistic undo/redo in flight)
 * and observe the full async lifecycle.
 *
 * Tested behaviour:
 *   - Undo optimistic intermediate state (before API confirms)
 *   - Undo confirmed final state
 *   - Undo failure rollback (entry pushed back onto past)
 *   - Redo optimistic + confirmed
 *   - Sequential undo + redo round-trip
 *   - MAX_HISTORY eviction
 *   - Multiple undos in sequence
 *   - Undo while task is pending (blocked)
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Task } from '../types';

const DELAY_MS = 200;

type MockTaskApi = {
  resetStore: (tasks?: Task[]) => void;
};

const { testApi } = vi.hoisted(() => {
  return { testApi: { current: null as MockTaskApi | null } };
});

vi.mock('../lib/taskApi', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../lib/taskApi')>();
  const api = new mod.TaskApi({ delayMs: DELAY_MS, failureRate: 0 });
  testApi.current = api;
  return { ...mod, default: api };
});

const { useTaskStore } = await import('../store/taskStore');

// ─── Fixtures ───────────────────────────────────────────────────────

const seed: Task = {
  id: 'h-1',
  title: 'History task',
  description: 'For undo/redo tests',
  status: 'todo',
  priority: 'medium',
  assignee: 'Alice Johnson',
  tags: [],
  createdAt: 1000,
  updatedAt: 1000,
};

function reset() {
  useTaskStore.setState({
    tasks: [seed],
    pendingTaskIds: new Set<string>(),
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
  testApi.current?.resetStore([seed]);
}

beforeEach(() => {
  vi.useFakeTimers();
  reset();
});

afterEach(() => {
  vi.useRealTimers();
});

/** Helper: perform a store action and flush its timer */
async function doAndFlush(fn: () => Promise<unknown>): Promise<void> {
  const p = fn();
  await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
  await p;
}

// ─── Undo lifecycle with timers ─────────────────────────────────────

describe('undo lifecycle (deterministic timers)', () => {
  it('undo applies entry.before optimistically then confirms after delay', async () => {
    // Step 1: confirmed move to produce a history entry
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    expect(useTaskStore.getState().past).toHaveLength(1);
    expect(useTaskStore.getState().tasks[0].status).toBe('done');

    // Step 2: start undo — do NOT flush yet
    const undoP = useTaskStore.getState().undo();

    // Intermediate: task is back to 'todo' optimistically, pending
    expect(useTaskStore.getState().tasks[0].status).toBe('todo');
    expect(useTaskStore.getState().pendingTaskIds.has('h-1')).toBe(true);
    expect(useTaskStore.getState().past).toHaveLength(0); // consumed

    // Step 3: flush to confirm undo
    await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
    await undoP;

    expect(useTaskStore.getState().tasks[0].status).toBe('todo');
    expect(useTaskStore.getState().pendingTaskIds.has('h-1')).toBe(false);
    expect(useTaskStore.getState().future).toHaveLength(1);
  });

  it('undo failure rolls back and restores entry to past', async () => {
    // Confirmed move
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));

    // Remove task from mock API so the undo API call fails
    testApi.current?.resetStore([]);

    const undoP = useTaskStore.getState().undo();

    // Optimistic: reverted to 'todo'
    expect(useTaskStore.getState().tasks[0].status).toBe('todo');
    expect(useTaskStore.getState().past).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
    await undoP;

    // Undo failed: rolled back to 'done', entry pushed back onto past
    expect(useTaskStore.getState().tasks[0].status).toBe('done');
    expect(useTaskStore.getState().past).toHaveLength(1);
    expect(useTaskStore.getState().future).toHaveLength(0);
    expect(
      useTaskStore.getState().toasts.some((t) => t.type === 'error' && t.message.includes('failed')),
    ).toBe(true);
  });
});

// ─── Redo lifecycle with timers ─────────────────────────────────────

describe('redo lifecycle (deterministic timers)', () => {
  it('redo applies entry.after optimistically then confirms', async () => {
    // move + undo → entry in future
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().future).toHaveLength(1);
    expect(useTaskStore.getState().tasks[0].status).toBe('todo');

    // Start redo — don't flush
    const redoP = useTaskStore.getState().redo();

    // Optimistic: 'done' again
    expect(useTaskStore.getState().tasks[0].status).toBe('done');
    expect(useTaskStore.getState().pendingTaskIds.has('h-1')).toBe(true);
    expect(useTaskStore.getState().future).toHaveLength(0);

    await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
    await redoP;

    expect(useTaskStore.getState().tasks[0].status).toBe('done');
    expect(useTaskStore.getState().pendingTaskIds.has('h-1')).toBe(false);
    expect(useTaskStore.getState().past).toHaveLength(1);
  });

  it('redo failure rolls back and restores entry to future', async () => {
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    await doAndFlush(() => useTaskStore.getState().undo());

    // Remove from API → redo will fail
    testApi.current?.resetStore([]);

    const redoP = useTaskStore.getState().redo();
    expect(useTaskStore.getState().tasks[0].status).toBe('done'); // optimistic

    await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
    await redoP;

    // Rolled back to 'todo', entry pushed back onto future
    expect(useTaskStore.getState().tasks[0].status).toBe('todo');
    expect(useTaskStore.getState().future).toHaveLength(1);
    expect(useTaskStore.getState().past).toHaveLength(0);
  });
});

// ─── Round-trip: undo then redo ─────────────────────────────────────

describe('undo → redo round-trip', () => {
  it('task returns to its original state after full round-trip', async () => {
    await doAndFlush(() => useTaskStore.getState().updateTask({ id: 'h-1', priority: 'high' }));
    expect(useTaskStore.getState().tasks[0].priority).toBe('high');

    // Undo → back to medium
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().tasks[0].priority).toBe('medium');

    // Redo → back to high
    await doAndFlush(() => useTaskStore.getState().redo());
    expect(useTaskStore.getState().tasks[0].priority).toBe('high');

    // Stacks
    expect(useTaskStore.getState().past).toHaveLength(1);
    expect(useTaskStore.getState().future).toHaveLength(0);
  });
});

// ─── Multiple sequential undos ──────────────────────────────────────

describe('multiple sequential undos', () => {
  it('undo three changes in reverse order', async () => {
    // Three changes: medium→high, then high→low, then assignee change
    await doAndFlush(() => useTaskStore.getState().updateTask({ id: 'h-1', priority: 'high' }));
    await doAndFlush(() => useTaskStore.getState().updateTask({ id: 'h-1', priority: 'low' }));
    await doAndFlush(() => useTaskStore.getState().updateTask({ id: 'h-1', assignee: 'Bob Smith' }));

    expect(useTaskStore.getState().past).toHaveLength(3);

    // Undo 1: revert assignee
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().tasks[0].assignee).toBe('Alice Johnson');
    expect(useTaskStore.getState().past).toHaveLength(2);
    expect(useTaskStore.getState().future).toHaveLength(1);

    // Undo 2: revert priority low → high
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().tasks[0].priority).toBe('high');
    expect(useTaskStore.getState().past).toHaveLength(1);
    expect(useTaskStore.getState().future).toHaveLength(2);

    // Undo 3: revert priority high → medium (original)
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().tasks[0].priority).toBe('medium');
    expect(useTaskStore.getState().past).toHaveLength(0);
    expect(useTaskStore.getState().future).toHaveLength(3);
  });
});

// ─── New action clears redo (with timer) ────────────────────────────

describe('new action clears redo stack (with timer)', () => {
  it('confirmed new action wipes redo entries', async () => {
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    await doAndFlush(() => useTaskStore.getState().undo());
    expect(useTaskStore.getState().future).toHaveLength(1);

    // New action
    await doAndFlush(() => useTaskStore.getState().updateTask({ id: 'h-1', priority: 'high' }));

    expect(useTaskStore.getState().future).toHaveLength(0);
    expect(useTaskStore.getState().past).toHaveLength(1);
    expect(useTaskStore.getState().past[0].label).toBe('Change priority to High');
  });
});

// ─── MAX_HISTORY eviction (with timer) ──────────────────────────────

describe('MAX_HISTORY with confirm delays', () => {
  it('oldest entries are evicted when stack exceeds 50', async () => {
    // Push 52 confirmed changes
    for (let i = 0; i < 52; i++) {
      const prio = i % 2 === 0 ? 'high' : 'low';
      await doAndFlush(() =>
        useTaskStore.getState().updateTask({ id: 'h-1', priority: prio }),
      );
    }

    expect(useTaskStore.getState().past).toHaveLength(50);
  });
});

// ─── Guard: undo blocked during pending ─────────────────────────────

describe('undo blocked during pending (with timer)', () => {
  it('cannot undo while the same task has an in-flight mutation', async () => {
    // Confirmed change → entry in past
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));

    // Start another mutation without flushing — task is now pending
    const pendingP = useTaskStore.getState().updateTask({ id: 'h-1', priority: 'high' });
    expect(useTaskStore.getState().pendingTaskIds.has('h-1')).toBe(true);

    // Attempt undo — blocked
    await useTaskStore.getState().undo();
    const warningToast = useTaskStore
      .getState()
      .toasts.find((t) => t.type === 'warning' && t.message.includes('saving'));
    expect(warningToast).toBeDefined();

    // past should still have the entry (not consumed)
    expect(useTaskStore.getState().past).toHaveLength(1);

    // Flush pending
    await vi.advanceTimersByTimeAsync(DELAY_MS + 1);
    await pendingP;
  });
});

// ─── selectedTask sync on undo ──────────────────────────────────────

describe('selectedTask stays in sync on undo/redo', () => {
  it('undo updates selectedTask when the undone task is open', async () => {
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    const doneTask = useTaskStore.getState().tasks[0];
    useTaskStore.setState({ selectedTask: doneTask });

    await doAndFlush(() => useTaskStore.getState().undo());

    expect(useTaskStore.getState().selectedTask!.status).toBe('todo');
  });

  it('redo updates selectedTask when the redone task is open', async () => {
    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    await doAndFlush(() => useTaskStore.getState().undo());
    const todoTask = useTaskStore.getState().tasks[0];
    useTaskStore.setState({ selectedTask: todoTask });

    await doAndFlush(() => useTaskStore.getState().redo());

    expect(useTaskStore.getState().selectedTask!.status).toBe('done');
  });

  it('undo does NOT touch selectedTask when a different task is open', async () => {
    const other: Task = {
      id: 'h-2',
      title: 'Other',
      description: '',
      status: 'todo',
      priority: 'low',
      assignee: 'Bob Smith',
      tags: [],
      createdAt: 2000,
      updatedAt: 2000,
    };
    useTaskStore.setState({
      tasks: [seed, other],
      selectedTask: other,
    });
    testApi.current?.resetStore([seed, other]);

    await doAndFlush(() => useTaskStore.getState().moveTaskStatus('h-1', 'done'));
    await doAndFlush(() => useTaskStore.getState().undo());

    // selectedTask is still the other task — untouched
    expect(useTaskStore.getState().selectedTask!.id).toBe('h-2');
  });
});
