import { useMemo } from 'react';
import { useTaskStore } from './taskStore';
import type { Task, TaskStatus } from '../types';
import { applyTaskFilters, countTasksByStatus, sortTasks } from '../utils/taskQuery';

function getUniqueSortedAssignees(tasks: Task[]): string[] {
  return Array.from(new Set(tasks.map((task) => task.assignee))).sort();
}

/**
 * Applies current filter state before sort so downstream selectors can share one source.
 *
 * Why: keeping this in a single hook avoids duplicating filter logic and ensures
 * all list/count selectors stay consistent with the same filtered snapshot.
 */
function useFilteredTasksBeforeSort(): Task[] {
  const tasks = useTaskStore((s) => s.tasks);
  const filters = useTaskStore((s) => s.filters);

  return useMemo(() => applyTaskFilters(tasks, filters), [tasks, filters]);
}

export function useFilteredTasks(): Task[] {
  const filteredTasks = useFilteredTasksBeforeSort();
  const sortBy = useTaskStore((s) => s.sortBy);

  return useMemo(() => sortTasks(filteredTasks, sortBy), [filteredTasks, sortBy]);
}

/**
 * Returns one column slice from the already-filtered and sorted task list.
 *
 * Why: this keeps column rendering aligned with global filter/sort state while
 * avoiding each column recomputing filter rules independently.
 */
export function useTasksByColumn(status: TaskStatus): Task[] {
  const filteredTasks = useFilteredTasks();

  return useMemo(
    () => filteredTasks.filter((task) => task.status === status),
    [filteredTasks, status],
  );
}

/**
 * Computes task totals and per-column counts from one filtered snapshot.
 *
 * Why: count badges and summary text should stay in lockstep with visible tasks.
 */
export function useTaskCounts(): { total: number; byColumn: Record<TaskStatus, number> } {
  const filteredTasks = useFilteredTasks();

  return useMemo(
    () => ({ total: filteredTasks.length, byColumn: countTasksByStatus(filteredTasks) }),
    [filteredTasks],
  );
}

/**
 * Returns sorted unique assignees for filter controls.
 *
 * Why: deriving this once here avoids rebuilding option lists in UI components.
 */
export function useAssigneeList(): string[] {
  const tasks = useTaskStore((s) => s.tasks);

  return useMemo(() => getUniqueSortedAssignees(tasks), [tasks]);
}

/**
 * Exposes current search query directly from filter state.
 *
 * Why: consumers can subscribe to one primitive value instead of the entire filter object.
 */
export function useSearchQuery(): string {
  return useTaskStore((s) => s.filters.search);
}

/**
 * Returns pending task IDs limited to the provided task list.
 *
 * Why: columns only care about pending state for visible tasks, so this narrows
 * subscriptions and avoids rerenders from unrelated pending mutations.
 */
export function usePendingTaskIdsForTasks(tasks: Task[]): Set<string> {
  const pendingKey = useTaskStore(
    useMemo(
      () =>
        (state) =>
          tasks
            .filter((task) => state.pendingTaskIds.has(task.id))
            .map((task) => task.id)
            .sort()
            .join(','),
      [tasks],
    ),
  );

  return useMemo(
    () => new Set(pendingKey ? pendingKey.split(',') : []),
    [pendingKey],
  );
}
