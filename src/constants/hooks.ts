import type { TaskPriority, TaskStatus } from '../types';

export const THEME_STORAGE_KEY = 'theme';
export const THEME_DARK_VALUE = 'dark';
export const THEME_LIGHT_VALUE = 'light';
export const PREFERS_DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)';

export const DEFAULT_DEBOUNCE_DELAY_MS = 300;

export const DND_POINTER_ACTIVATION_DISTANCE = 5;
export const DND_COLUMN_STATUSES: readonly TaskStatus[] = ['todo', 'in-progress', 'done'];
export const DND_FALLBACK_COLUMN_TITLE = 'a column';

export const REALTIME_DEFAULT_MIN_INTERVAL_MS = 10_000;
export const REALTIME_DEFAULT_MAX_INTERVAL_MS = 15_000;
export const REALTIME_STATUS_CHANGE_THRESHOLD = 0.4;
export const REALTIME_PRIORITY_CHANGE_THRESHOLD = 0.7;
export const REALTIME_EVENT_ID_PREFIX = 'ext';
export const REALTIME_EDITING_CONFLICT_WARNING_SUFFIX = "modified the task you're editing";

export const REALTIME_EXTERNAL_ACTORS = [
  'Sarah Chen',
  'Mike Taylor',
  'Lisa Park',
  'James Carter',
  'Priya Sharma',
] as const;

const asBracketedPrefix = (value: string): string => `[${value}]`;

export const REALTIME_TITLE_PREFIXES = [
  asBracketedPrefix('URGENT'),
  asBracketedPrefix('Updated'),
  asBracketedPrefix('Reviewed'),
  asBracketedPrefix('Blocked'),
  asBracketedPrefix('Ready'),
] as const;

export const REALTIME_PRIORITY_VALUES: readonly TaskPriority[] = ['low', 'medium', 'high'];

export const UNDO_REDO_SHORTCUT_KEY = 'z';
export const UNDO_REDO_TEXT_INPUT_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'] as const;
