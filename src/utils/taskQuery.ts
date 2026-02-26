import type { SortOption, Task, TaskFilterState, TaskStatus } from '../types';
import { PRIORITY_ORDER, TASK_STATUSES } from '../constants';

/**
 * Applies active filters in search → priority → assignee order.
 *
 * Why: deterministic filter ordering keeps behavior predictable and easier to reason about in tests.
 */
export function applyTaskFilters(tasks: readonly Task[], filters: TaskFilterState): Task[] {
  let result = tasks;
  const searchQuery = filters.search.trim().toLowerCase();
  const assigneeFilter = filters.assignee.trim();

  if (searchQuery) {
    result = result.filter(
      (task) =>
        task.title.toLowerCase().includes(searchQuery) ||
        task.description.toLowerCase().includes(searchQuery) ||
        task.assignee.toLowerCase().includes(searchQuery),
    );
  }

  if (filters.priority !== 'all') {
    result = result.filter((task) => task.priority === filters.priority);
  }

  if (assigneeFilter) {
    result = result.filter((task) => task.assignee === assigneeFilter);
  }

  return [...result];
}

type SortComparator = (a: Task, b: Task) => number;

const SORT_COMPARATORS: Record<SortOption, SortComparator> = {
  createdAt: (a, b) => b.createdAt - a.createdAt,
  priority: (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  title: (a, b) => a.title.localeCompare(b.title),
};

/**
 * Returns a sorted copy based on the selected sort strategy.
 *
 * Why: returning a copy preserves referential safety for callers that depend on immutable inputs.
 */
export function sortTasks(tasks: readonly Task[], sortBy: SortOption): Task[] {
  const sorted = [...tasks];
  const comparator = SORT_COMPARATORS[sortBy] ?? SORT_COMPARATORS.createdAt;

  sorted.sort(comparator);

  return sorted;
}

function createEmptyStatusCounts(): Record<TaskStatus, number> {
  const counts = {} as Record<TaskStatus, number>;
  for (const status of TASK_STATUSES) {
    counts[status] = 0;
  }
  return counts;
}

/**
 * Counts tasks per status and always returns every status key.
 *
 * Why: stable key presence simplifies badge rendering by removing undefined checks in UI.
 */
export function countTasksByStatus(tasks: readonly Task[]): Record<TaskStatus, number> {
  const counts = createEmptyStatusCounts();

  for (const task of tasks) {
    counts[task.status] += 1;
  }

  return counts;
}
