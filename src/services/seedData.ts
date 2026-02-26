import mockTasks from './mockTasks.json';
import type { Task } from '../types';

const MOCK_TASKS = mockTasks as Task[];

/** Returns up to `count` tasks from `mockTasks.json` in file order. */
export function generateTasks(count: number): Task[] {
  if (count <= 0 || MOCK_TASKS.length === 0) return [];

  return MOCK_TASKS.slice(0, count).map((task) => ({
    ...task,
    tags: [...task.tags],
  }));
}

/** Returns the default mock dataset from `mockTasks.json`. */
export function getDefaultTasks(): Task[] {
  return generateTasks(MOCK_TASKS.length);
}
