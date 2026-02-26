import { describe, it, expect, beforeEach } from 'vitest';
import { TaskApi } from '../lib/taskApi';
import type { CreateTaskInput, TaskUpdatePayload } from '../types';

// ─── Factory: instant, never-fail API by default ────────────────────

function createApi(overrides?: { failureRate?: number }) {
  return new TaskApi({ delayMs: 0, failureRate: 0, ...overrides });
}

let api: TaskApi;

beforeEach(() => {
  api = createApi();
});

// ─── Happy-path tests ───────────────────────────────────────────────

describe('taskApi', () => {
  it('fetchTasks returns an array of tasks', async () => {
    const result = await api.fetchTasks();
    expect(result.success).toBe(true);
    if (result.success) {
      expect(Array.isArray(result.data)).toBe(true);
      expect(result.data.length).toBeGreaterThan(0);
    }
  });

  it('createTask adds a new task and returns it', async () => {
    const input: CreateTaskInput = {
      title: 'Test Task',
      description: 'A test',
      status: 'todo',
      priority: 'high',
      assignee: 'Alice Johnson',
      tags: ['frontend', 'bug'],
    };

    const result = await api.createTask(input);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Test Task');
      expect(result.data.id).toBeDefined();
      expect(result.data.status).toBe('todo');
      expect(result.data.tags).toEqual(['frontend', 'bug']);
      expect(result.data.createdAt).toBeGreaterThan(0);
    }
  });

  it('updateTask modifies an existing task', async () => {
    const fetched = await api.fetchTasks();
    if (!fetched.success) throw new Error('fetch failed');

    const existing = fetched.data[0];
    const input: TaskUpdatePayload = { id: existing.id, title: 'Updated Title' };

    const result = await api.updateTask(input);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Updated Title');
      expect(result.data.id).toBe(existing.id);
      expect(result.data.updatedAt).toBeGreaterThanOrEqual(existing.updatedAt);
    }
  });

  it('deleteTask removes a task', async () => {
    const fetched = await api.fetchTasks();
    if (!fetched.success) throw new Error('fetch failed');

    const id = fetched.data[0].id;
    const result = await api.deleteTask(id);
    expect(result.success).toBe(true);

    // Verify it's gone
    const fetchedAfter = await api.fetchTasks();
    if (fetchedAfter.success) {
      expect(fetchedAfter.data.find((t) => t.id === id)).toBeUndefined();
    }
  });

  it('moveTask changes a task status', async () => {
    const fetched = await api.fetchTasks();
    if (!fetched.success) throw new Error('fetch failed');

    const task = fetched.data.find((t) => t.status === 'todo');
    if (!task) throw new Error('no todo task');

    const result = await api.moveTask(task.id, 'in-progress');
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe('in-progress');
    }
  });

  // ── Error paths ──

  it('updateTask returns error for non-existent task', async () => {
    const result = await api.updateTask({ id: 'nonexistent', title: 'Fail' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('not found');
    }
  });

  it('deleteTask returns error for non-existent task', async () => {
    const result = await api.deleteTask('nonexistent');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toContain('not found');
    }
  });

  // ── Injected failure rate ──

  it('returns failure when failureRate is 1', async () => {
    const failApi = createApi({ failureRate: 1 });
    const result = await failApi.fetchTasks();
    expect(result.success).toBe(false);
  });

  it('all methods respect injected failure rate', async () => {
    const failApi = createApi({ failureRate: 1 });

    const results = await Promise.all([
      failApi.createTask({
        title: 'x',
        description: '',
        status: 'todo',
        priority: 'low',
        assignee: 'Alice Johnson',
        tags: [],
      }),
      failApi.updateTask({ id: 'x', title: 'y' }),
      failApi.deleteTask('x'),
      failApi.moveTask('x', 'done'),
    ]);

    for (const r of results) {
      expect(r.success).toBe(false);
    }
  });

  // ── resetStore ──

  it('resetStore restores initial tasks', async () => {
    const fetched1 = await api.fetchTasks();
    if (!fetched1.success) throw new Error('fetch failed');
    const countBefore = fetched1.data.length;

    // delete one
    await api.deleteTask(fetched1.data[0].id);

    // reset
    api.resetStore();

    const fetched2 = await api.fetchTasks();
    if (!fetched2.success) throw new Error('fetch failed');
    expect(fetched2.data.length).toBe(countBefore);
  });
});
