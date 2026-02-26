import { describe, expect, it } from 'vitest';
import mockTasks from '../services/mockTasks.json';
import { generateTasks } from '../services/seedData';

describe('seedData', () => {
  it('normalizes JSON dates into numeric timestamps and keeps temporal order', () => {
    const tasks = generateTasks(100);

    expect(tasks).toHaveLength(mockTasks.length);
    for (const task of tasks) {
      expect(typeof task.createdAt).toBe('number');
      expect(typeof task.updatedAt).toBe('number');
      expect(task.updatedAt).toBeGreaterThanOrEqual(task.createdAt);
    }
  });

  it('uses JSON templates in file order without synthetic expansion', () => {
    const tasks = generateTasks(mockTasks.length + 5);

    expect(tasks).toHaveLength(mockTasks.length);
    expect(tasks[0].title).toBe(mockTasks[0].title);
    expect(tasks[tasks.length - 1].title).toBe(mockTasks[mockTasks.length - 1].title);
  });

  it('returns identical output for repeated calls', () => {
    const first = generateTasks(25);
    const second = generateTasks(25);

    expect(second).toEqual(first);
  });
});
