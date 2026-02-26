export const FILTER_HIGHLIGHT_MARK_CLASS_NAME =
  'rounded-sm bg-yellow-200 px-0.5 text-gray-900 dark:bg-yellow-400 dark:text-gray-900';

export const FILTER_BAR_CONTAINER_CLASS =
  'flex flex-wrap items-center gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800';

export const FILTER_BAR_SEARCH_WRAPPER_CLASS = 'relative min-w-48 flex-1 sm:min-w-64';
export const FILTER_BAR_SEARCH_ICON_CLASS =
  'absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-500';
export const FILTER_BAR_SEARCH_INPUT_CLASS =
  'w-full rounded-lg border border-gray-300 py-2 pl-9 pr-8 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 dark:placeholder-gray-400';

export const FILTER_BAR_SELECT_CLASS =
  'rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200';

export const FILTER_BAR_CLEAR_SEARCH_BUTTON_CLASS =
  'absolute right-2.5 top-1/2 -translate-y-1/2 rounded text-gray-500 hover:text-gray-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:text-gray-500 dark:hover:text-gray-300';
export const FILTER_BAR_SMALL_ICON_CLASS = 'h-3.5 w-3.5';

export const FILTER_BAR_CLEAR_ALL_BUTTON_CLASS =
  'inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700';
export const FILTER_BAR_ACTIVE_COUNT_BADGE_CLASS =
  'flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-100 px-1.5 text-xs font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300';

export const FILTER_BAR_SUMMARY_CLASS =
  'ml-auto flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400';
export const FILTER_BAR_SUMMARY_BREAKDOWN_CLASS = 'hidden sm:inline';

export const FILTER_BAR_SEARCH_FILTER_KEY = 'search';
export const FILTER_BAR_PRIORITY_FILTER_KEY = 'priority';
export const FILTER_BAR_ASSIGNEE_FILTER_KEY = 'assignee';

export const FILTER_BAR_PRIORITY_ALL_VALUE = 'all';
export const FILTER_BAR_ASSIGNEE_ALL_VALUE = '';
export const FILTER_BAR_CLEAR_ALL_PLURAL_SUFFIX = 's';
export const FILTER_BAR_ACTIVE_COLUMN_KEY = 'in-progress';

export const FILTER_BAR_PRIORITY_OPTIONS = ['high', 'medium', 'low'] as const;

export const FILTER_BAR_I18N_KEYS = {
  roleLabel: 'filters.roleLabel',
  searchPlaceholder: 'filters.search.placeholder',
  searchAriaLabel: 'filters.search.ariaLabel',
  searchClear: 'filters.search.clear',
  priorityAriaLabel: 'filters.priority.ariaLabel',
  priorityAll: 'filters.priority.all',
  assigneeAriaLabel: 'filters.assignee.ariaLabel',
  assigneeAll: 'filters.assignee.all',
  clearAllLabel: 'filters.clearAll.label',
  clearAllAriaLabel: 'filters.clearAll.ariaLabel',
  summaryTasks: 'filters.summary.tasks',
  summaryBreakdown: 'filters.summary.breakdown',
} as const;

export const FILTER_BAR_PRIORITY_I18N_KEYS = {
  high: 'filters.priority.high',
  medium: 'filters.priority.medium',
  low: 'filters.priority.low',
} as const;
