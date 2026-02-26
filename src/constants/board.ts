import type { TaskPriority, TaskStatus } from '../types';

export const BOARD_PROFILER_ID = 'Board';
export const BOARD_PROFILER_LOG_PREFIX = '[Profiler]';
export const BOARD_PROFILER_DISABLE_KEY = 'disableProfiler';
export const BOARD_PROFILER_FRAME_BUDGET_MS = 16;
export const BOARD_REGION_ARIA_LABEL = 'Task board columns';
export const BOARD_EMPTY_SEARCH_QUERY = '';

export const COLUMN_COLORS: Record<TaskStatus, string> = {
  'todo': 'border-t-blue-500 dark:border-t-blue-400',
  'in-progress': 'border-t-amber-500 dark:border-t-amber-400',
  'done': 'border-t-green-500 dark:border-t-green-400',
};

export const COLUMN_DOT_COLORS: Record<TaskStatus, string> = {
  'todo': 'bg-blue-500',
  'in-progress': 'bg-amber-500',
  'done': 'bg-green-500',
};

export const COLUMN_SKELETON_COUNTS: Record<TaskStatus, number> = {
  'todo': 4,
  'in-progress': 3,
  'done': 3,
};

export const COLUMN_ESTIMATED_CARD_HEIGHT = 140;
export const COLUMN_EMPTY_STATE_TITLE = 'No tasks';
export const COLUMN_EMPTY_STATE_DESCRIPTION = 'Drag tasks here or create one';
export const COLUMN_LOADING_LABEL_PREFIX = 'Loading';
export const COLUMN_LOADING_LABEL_SUFFIX = 'tasks';
export const COLUMN_TASK_LABEL = 'task';
export const COLUMN_PLURAL_SUFFIX = 's';
export const COLUMN_SKELETON_KEY_PREFIX = 'skeleton';

export const STATUS_LABELS: Record<TaskStatus, string> = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done',
};

export const PRIORITY_ACCENT: Record<TaskPriority, string> = {
  high: 'border-l-red-500 dark:border-l-red-400',
  medium: 'border-l-amber-400 dark:border-l-amber-300',
  low: 'border-l-emerald-400 dark:border-l-emerald-300',
};

export const PRIORITY_PILL: Record<TaskPriority, string> = {
  high: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  low: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
};

export const STATUS_BADGE_STYLES: Record<TaskStatus, { dot: string; text: string }> = {
  'todo': { dot: 'bg-blue-400', text: 'text-blue-500 dark:text-blue-400' },
  'in-progress': { dot: 'bg-amber-400', text: 'text-amber-500 dark:text-amber-400' },
  'done': { dot: 'bg-emerald-400', text: 'text-emerald-500 dark:text-emerald-400' },
};

export const TASK_CARD_ASSIGNEE_SPLIT_DELIMITER = ' ';
export const TASK_CARD_DATE_LOCALE = 'en-US';
export const TASK_CARD_DATE_FORMAT = { month: 'short', day: 'numeric' } as const;
export const TASK_CARD_EDIT_KEY = 'Enter';
export const TASK_CARD_ARIA_TITLE_PREFIX = 'Task';
export const TASK_CARD_ARIA_STATUS_PREFIX = 'Status';
export const TASK_CARD_ARIA_PRIORITY_PREFIX = 'Priority';
export const TASK_CARD_ARIA_ASSIGNEE_PREFIX = 'Assigned to';
export const TASK_CARD_SAVING_ARIA_LABEL = 'Saving changes';
export const TASK_CARD_SAVING_SR_TEXT = 'Saving…';

export const formatTaskCardAriaLabel = (
  title: string,
  statusLabel: string,
  priority: string,
  assignee: string,
): string =>
  `${TASK_CARD_ARIA_TITLE_PREFIX}: ${title}. ${TASK_CARD_ARIA_STATUS_PREFIX}: ${statusLabel}. ${TASK_CARD_ARIA_PRIORITY_PREFIX}: ${priority}. ${TASK_CARD_ARIA_ASSIGNEE_PREFIX} ${assignee}`;
