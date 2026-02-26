import type { TaskPriority } from '../types';

const UI_INLINE_FLEX_CENTER_CLASS = 'inline-flex items-center justify-center';
const UI_FOCUS_RING_BLUE_CLASS = 'focus:outline-none focus:ring-2 focus:ring-blue-500';
const UI_FOCUS_RING_BLUE_OFFSET_2_CLASS = `${UI_FOCUS_RING_BLUE_CLASS} focus:ring-offset-2`;
const UI_FOCUS_RING_RED_CLASS = 'focus:outline-none focus:ring-2 focus:ring-red-500';
const UI_FOCUS_RING_RED_OFFSET_2_CLASS = `${UI_FOCUS_RING_RED_CLASS} focus:ring-offset-2`;

const UI_GRAY_TEXT_INTERACTIVE_CLASS =
	'text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:bg-gray-700 dark:hover:text-gray-300';
const UI_GRAY_TEXT_INTERACTIVE_STRONG_CLASS =
	'text-gray-600 hover:bg-gray-100 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-gray-700';

export const SEARCH_DEBOUNCE_MS = 300;

export const UNDO_REDO_TOOLBAR_ARIA_LABEL = 'Undo and Redo';

export const UNDO_LABEL_PREFIX = 'Undo';
export const REDO_LABEL_PREFIX = 'Redo';
export const NOTHING_TO_UNDO_LABEL = 'Nothing to undo';
export const NOTHING_TO_REDO_LABEL = 'Nothing to redo';

export const PLATFORM_MAC_PATTERN = /Mac|iPhone|iPad|iPod/;
export const UNDO_SHORTCUT_MAC = '⌘Z';
export const UNDO_SHORTCUT_OTHER = 'Ctrl+Z';
export const REDO_SHORTCUT_MAC = '⌘⇧Z';
export const REDO_SHORTCUT_OTHER = 'Ctrl+Shift+Z';

export const UNDO_REDO_TOOLBAR_CLASS = 'flex items-center gap-1';
export const UNDO_REDO_BUTTON_BASE_CLASS =
	`${UI_INLINE_FLEX_CENTER_CLASS} rounded-md p-1.5 text-sm transition-colors`;
export const UNDO_REDO_BUTTON_ENABLED_CLASS =
	'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200';
export const UNDO_REDO_BUTTON_DISABLED_CLASS =
	'cursor-not-allowed text-gray-400 dark:text-gray-600';

export const BADGE_BASE_CLASS =
	'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize';
export const BADGE_PRIORITY_CLASS: Record<TaskPriority, string> = {
	high: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
	medium:
		'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
	low: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
};

export const EMPTY_STATE_CONTAINER_CLASS =
	'flex flex-col items-center justify-center py-8 text-center';
export const EMPTY_STATE_ICON_CLASS = 'mb-3 h-10 w-10 text-gray-400 dark:text-gray-600';
export const EMPTY_STATE_TITLE_CLASS = 'text-sm font-medium text-gray-600 dark:text-gray-400';
export const EMPTY_STATE_DESCRIPTION_CLASS = 'mt-1 text-xs text-gray-500 dark:text-gray-500';
export const EMPTY_STATE_ICON_PATH =
	'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 5h6';

export const ERROR_BOUNDARY_HEADING = 'Something went wrong';
export const ERROR_BOUNDARY_FALLBACK_MESSAGE = 'An unexpected error occurred. Please try again.';
export const ERROR_BOUNDARY_RETRY_LABEL = 'Try again';
export const ERROR_BOUNDARY_COLUMN_RELOAD_LABEL = 'Reload column';
export const ERROR_BOUNDARY_COLUMN_FAILURE_SUFFIX = 'column failed to render';
export const ERROR_BOUNDARY_COLUMN_FALLBACK_MESSAGE = 'An unexpected error occurred in this column.';
export const ERROR_BOUNDARY_MODAL_FALLBACK_MESSAGE = 'An error occurred inside the modal. Close and try again.';
export const ERROR_BOUNDARY_MODAL_CLOSE_LABEL = 'Close modal';
export const ERROR_BOUNDARY_LOG_PREFIX = 'ErrorBoundary caught:';
export const ERROR_BOUNDARY_RETRY_BUTTON_CLASS =
	`inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 ${UI_FOCUS_RING_RED_OFFSET_2_CLASS} dark:bg-red-500 dark:hover:bg-red-600 dark:focus:ring-offset-gray-900`;
export const ERROR_BOUNDARY_COLUMN_RETRY_BUTTON_CLASS =
	'inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 shadow-sm transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-1 dark:border-red-700 dark:bg-gray-800 dark:text-red-400 dark:hover:bg-gray-700';
export const ERROR_BOUNDARY_MODAL_CLOSE_BUTTON_CLASS =
	`inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700 ${UI_FOCUS_RING_BLUE_OFFSET_2_CLASS} dark:focus:ring-offset-gray-900`;

export const APP_HEADER_THEME_TOGGLE_BUTTON_CLASS =
	`${UI_INLINE_FLEX_CENTER_CLASS} rounded-lg p-2 ${UI_GRAY_TEXT_INTERACTIVE_STRONG_CLASS}`;
export const APP_HEADER_CREATE_BUTTON_CLASS =
	`inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 ${UI_FOCUS_RING_BLUE_OFFSET_2_CLASS} dark:bg-blue-500 dark:hover:bg-blue-600 dark:focus:ring-offset-gray-800`;
export const APP_HEADER_CONTAINER_CLASS =
	'flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4 shadow-sm dark:border-gray-700 dark:bg-gray-800';
export const APP_HEADER_ACTIONS_CLASS = 'flex items-center gap-3';
export const APP_HEADER_TITLE_CLASS = 'text-xl font-bold text-gray-900 dark:text-gray-100';
export const APP_HEADER_SUBTITLE_CLASS = 'text-xs font-medium text-gray-600 dark:text-gray-400';

export const MODAL_DIALOG_CLASS =
	'fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4';
export const MODAL_PANEL_CLASS =
	'w-full max-w-lg rounded-xl bg-white shadow-2xl dark:bg-gray-800 dark:shadow-gray-900/50';
export const MODAL_HEADER_CLASS =
	'flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700';
export const MODAL_TITLE_CLASS = 'text-lg font-semibold text-gray-900 dark:text-gray-100';
export const MODAL_BODY_CLASS = 'px-6 py-4';
export const MODAL_CLOSE_BUTTON_CLASS =
	`rounded-lg p-1 ${UI_GRAY_TEXT_INTERACTIVE_CLASS} focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`;
export const MODAL_CLOSE_ARIA_LABEL = 'Close modal';
export const MODAL_FOCUSABLE_SELECTOR =
	'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
export const MODAL_AUTO_FOCUS_SELECTOR = 'input, select, textarea';
export const MODAL_LOADING_OVERLAY_CLASS = 'fixed inset-0 z-50 flex items-center justify-center bg-black/40';
export const MODAL_LOADING_SPINNER_CLASS =
	'h-9 w-9 animate-spin rounded-full border-4 border-white border-t-transparent';
export const MODAL_LOADING_ARIA_LABEL = 'Loading modal';

export const TOAST_CONTAINER_CLASS = 'fixed bottom-5 right-5 z-[9999] flex flex-col gap-2';
export const TOAST_ITEM_CLASS =
	'w-72 rounded-lg bg-white shadow-lg ring-1 ring-black/8 transition-all duration-250 dark:bg-gray-900 dark:ring-white/8';
export const TOAST_CONTENT_ROW_CLASS = 'flex items-start gap-3 px-4 py-3';
export const TOAST_DISMISS_BUTTON_CLASS =
	'flex-shrink-0 rounded p-0.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-300';
export const TOAST_ITEM_VISIBLE_CLASS = 'translate-y-0 opacity-100';
export const TOAST_ITEM_HIDDEN_CLASS = 'translate-y-2 opacity-0';
export const TOAST_DISMISS_ARIA_LABEL = 'Dismiss';
export const TOAST_DISMISS_DELAY_MS = 250;
export const TOAST_TYPE_LABELS = {
	success: 'Success',
	error: 'Error',
	info: 'Info',
	warning: 'Warning',
} as const;
