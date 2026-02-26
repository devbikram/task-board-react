import { describe, it, expect } from 'vitest';
import {
  buildColumnOrders,
  syncColumnOrders,
  findColumn,
  type ColumnOrders,
} from '../hooks/useDragAndDrop';
import type { Task, TaskStatus } from '../types';

// ─── Factory ────────────────────────────────────────────────────────

let seq = 0;

function makeTask(overrides: Partial<Task> = {}): Task {
  const id = `task-${++seq}`;
  return {
    id,
    title: `Task ${id}`,
    description: '',
    status: 'todo' as TaskStatus,
    priority: 'medium',
    assignee: 'Alice Johnson',
    tags: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ...overrides,
  };
}

// ─── buildColumnOrders ──────────────────────────────────────────────

describe('buildColumnOrders', () => {
  it('groups task ids by status', () => {
    const tasks = [
      makeTask({ id: 'a', status: 'todo' }),
      makeTask({ id: 'b', status: 'in-progress' }),
      makeTask({ id: 'c', status: 'todo' }),
      makeTask({ id: 'd', status: 'done' }),
    ];

    const orders = buildColumnOrders(tasks);
    expect(orders.todo).toEqual(['a', 'c']);
    expect(orders['in-progress']).toEqual(['b']);
    expect(orders.done).toEqual(['d']);
  });

  it('returns empty arrays for columns with no tasks', () => {
    const orders = buildColumnOrders([]);
    expect(orders.todo).toEqual([]);
    expect(orders['in-progress']).toEqual([]);
    expect(orders.done).toEqual([]);
  });
});

// ─── syncColumnOrders ───────────────────────────────────────────────

describe('syncColumnOrders', () => {
  it('preserves existing order and appends new tasks', () => {
    const prev: ColumnOrders = {
      todo: ['c', 'a'],
      'in-progress': [],
      done: [],
    };

    const tasks = [
      makeTask({ id: 'a', status: 'todo' }),
      makeTask({ id: 'c', status: 'todo' }),
      makeTask({ id: 'new', status: 'todo' }),
    ];

    const next = syncColumnOrders(prev, tasks);
    expect(next.todo).toEqual(['c', 'a', 'new']);
  });

  it('removes tasks that no longer exist', () => {
    const prev: ColumnOrders = {
      todo: ['a', 'b', 'c'],
      'in-progress': [],
      done: [],
    };

    // 'b' was deleted
    const tasks = [
      makeTask({ id: 'a', status: 'todo' }),
      makeTask({ id: 'c', status: 'todo' }),
    ];

    const next = syncColumnOrders(prev, tasks);
    expect(next.todo).toEqual(['a', 'c']);
  });

  it('moves tasks that changed status', () => {
    const prev: ColumnOrders = {
      todo: ['a', 'b'],
      'in-progress': ['c'],
      done: [],
    };

    // 'b' moved from todo → in-progress in the store
    const tasks = [
      makeTask({ id: 'a', status: 'todo' }),
      makeTask({ id: 'b', status: 'in-progress' }),
      makeTask({ id: 'c', status: 'in-progress' }),
    ];

    const next = syncColumnOrders(prev, tasks);
    expect(next.todo).toEqual(['a']);
    expect(next['in-progress']).toEqual(['c', 'b']); // 'c' kept its order, 'b' appended
  });

  it('handles all tasks being filtered out', () => {
    const prev: ColumnOrders = {
      todo: ['a', 'b'],
      'in-progress': ['c'],
      done: ['d'],
    };

    const next = syncColumnOrders(prev, []);
    expect(next.todo).toEqual([]);
    expect(next['in-progress']).toEqual([]);
    expect(next.done).toEqual([]);
  });
});

// ─── findColumn ─────────────────────────────────────────────────────

describe('findColumn', () => {
  const orders: ColumnOrders = {
    todo: ['a', 'b'],
    'in-progress': ['c'],
    done: ['d', 'e'],
  };

  it('finds the column containing a task id', () => {
    expect(findColumn('a', orders)).toBe('todo');
    expect(findColumn('c', orders)).toBe('in-progress');
    expect(findColumn('e', orders)).toBe('done');
  });

  it('returns null for unknown ids', () => {
    expect(findColumn('unknown', orders)).toBeNull();
  });
});
