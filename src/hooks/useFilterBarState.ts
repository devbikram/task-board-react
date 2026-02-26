import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { TaskPriority } from '../types';
import { useTaskStore } from '../store/taskStore';
import { useTaskCounts, useAssigneeList } from '../store/selectors';
import { useDebounce } from './useDebounce';
import { countActiveFilters } from '../utils/filterHelpers';
import {
  FILTER_BAR_ASSIGNEE_FILTER_KEY,
  FILTER_BAR_PRIORITY_ALL_VALUE,
  FILTER_BAR_PRIORITY_FILTER_KEY,
  FILTER_BAR_SEARCH_FILTER_KEY,
  SEARCH_DEBOUNCE_MS,
} from '../constants';

/**
 * Centralizes FilterBar state wiring and event handlers.
 *
 * Why: isolating store subscriptions + debounce synchronization keeps the UI
 * component presentation-focused and makes filter behavior easier to test.
 */
export function useFilterBarState() {
  /** Subscribe to atomic store slices to avoid rerenders from unrelated state updates. */
  const filterPriority = useTaskStore((state) => state.filters.priority);
  const filterAssignee = useTaskStore((state) => state.filters.assignee);
  const filterSearch = useTaskStore((state) => state.filters.search);
  const setFilter = useTaskStore((state) => state.setFilter);
  const clearFilters = useTaskStore((state) => state.clearFilters);

  const { total, byColumn } = useTaskCounts();
  const assignees = useAssigneeList();

  /** Keep active-filter count computation stable and scoped to primitive filter values. */
  const filters = useMemo(
    () => ({ priority: filterPriority, assignee: filterAssignee, search: filterSearch }),
    [filterPriority, filterAssignee, filterSearch],
  );
  const activeCount = useMemo(() => countActiveFilters(filters), [filters]);

  const [localSearch, setLocalSearch] = useState(filterSearch);
  const debouncedSearch = useDebounce(localSearch, SEARCH_DEBOUNCE_MS);
  const [, startTransition] = useTransition();

  /**
   * Propagates local debounced search text to global filters.
   *
   * Why: debounce avoids filter pipeline churn while users are typing.
   */
  useEffect(() => {
    startTransition(() => setFilter(FILTER_BAR_SEARCH_FILTER_KEY, debouncedSearch));
  }, [debouncedSearch, setFilter, startTransition]);

  /**
   * Mirrors external search resets into local input value.
   *
   * Why: store resets can occur outside this component (e.g. clear-all actions),
   * and the text input should stay in sync with those updates.
   */
  useEffect(() => {
    let previousSearch = useTaskStore.getState().filters.search;
    const unsubscribe = useTaskStore.subscribe((state) => {
      const nextSearch = state.filters.search;
      if (nextSearch === '' && previousSearch !== '') {
        setLocalSearch('');
      }
      previousSearch = nextSearch;
    });

    return unsubscribe;
  }, []);

  const handleSearchChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => setLocalSearch(event.target.value),
    [],
  );

  const handleClearSearch = useCallback(() => {
    setLocalSearch('');
    setFilter(FILTER_BAR_SEARCH_FILTER_KEY, '');
  }, [setFilter]);

  const handlePriorityChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) =>
      startTransition(() =>
        setFilter(
          FILTER_BAR_PRIORITY_FILTER_KEY,
          event.target.value as TaskPriority | typeof FILTER_BAR_PRIORITY_ALL_VALUE,
        ),
      ),
    [setFilter, startTransition],
  );

  const handleAssigneeChange = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) =>
      startTransition(() => setFilter(FILTER_BAR_ASSIGNEE_FILTER_KEY, event.target.value)),
    [setFilter, startTransition],
  );

  const handleClearAll = useCallback(() => {
    clearFilters();
    setLocalSearch('');
  }, [clearFilters]);

  return {
    total,
    byColumn,
    assignees,
    filterPriority,
    filterAssignee,
    localSearch,
    activeCount,
    handleSearchChange,
    handleClearSearch,
    handlePriorityChange,
    handleAssigneeChange,
    handleClearAll,
  };
}
