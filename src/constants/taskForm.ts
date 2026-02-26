import type { TranslationKey } from '../i18n/t';
import type { CreateTaskInput, Task, TaskPriority } from '../types';

export const TASK_MODAL_TITLE_CREATE_KEY: TranslationKey = 'taskModal.title.create';
export const TASK_MODAL_TITLE_EDIT_KEY: TranslationKey = 'taskModal.title.edit';
export const TASK_MODAL_NEW_TASK_KEY = 'new-task';

export const TASK_FORM_SUBMIT_ERROR_FALLBACK = 'Failed to submit. Please try again.';
export const TASK_FORM_TITLE_LABEL = 'Title';
export const TASK_FORM_DESCRIPTION_LABEL = 'Description';
export const TASK_FORM_ASSIGNEE_LABEL = 'Assignee';
export const TASK_FORM_STATUS_LABEL = 'Status';
export const TASK_FORM_PRIORITY_LABEL = 'Priority';
export const TASK_FORM_TAGS_LABEL = 'Tags';
export const TASK_FORM_TITLE_PLACEHOLDER = 'What needs to be done?';
export const TASK_FORM_DESCRIPTION_PLACEHOLDER = 'Add a description…';
export const TASK_FORM_TAG_PLACEHOLDER_EMPTY = 'Type to filter tags…';
export const TASK_FORM_NO_MATCHING_TAGS = 'No matching tags';
export const TASK_FORM_ASSIGNEE_PLACEHOLDER = 'Select assignee…';
export const TASK_FORM_OPTIONAL_LABEL = 'Optional';
export const TASK_FORM_CANCEL_LABEL = 'Cancel';
export const TASK_FORM_DELETE_LABEL = 'Delete';
export const TASK_FORM_CREATE_LABEL = 'Create Task';
export const TASK_FORM_SAVE_LABEL = 'Save Changes';
export const TASK_FORM_REMOVE_TAG_PREFIX = 'Remove';
export const TASK_FORM_AVAILABLE_TAGS_ARIA_LABEL = 'Available tags';

export const TASK_FORM_FIELDS = {
	TITLE: 'title',
	DESCRIPTION: 'description',
	ASSIGNEE: 'assignee',
	STATUS: 'status',
	PRIORITY: 'priority',
} as const satisfies Record<string, keyof CreateTaskInput>;

export const TASK_FORM_IDS = {
	TITLE_INPUT: 'task-title',
	TITLE_ERROR: 'title-error',
	DESCRIPTION_INPUT: 'task-desc',
	DESCRIPTION_ERROR: 'desc-error',
	ASSIGNEE_INPUT: 'task-assignee',
	ASSIGNEE_ERROR: 'assignee-error',
	STATUS_INPUT: 'task-status',
	PRIORITY_INPUT: 'task-priority',
	TAG_INPUT: 'tag-input',
	TAG_DROPDOWN: 'tag-dropdown',
} as const;

export const TASK_FORM_KEYS = {
	ESCAPE: 'Escape',
	ENTER: 'Enter',
	BACKSPACE: 'Backspace',
	COMMA: ',',
} as const;

export const TASK_FORM_INITIAL_FORM: CreateTaskInput = {
	title: '',
	description: '',
	status: 'todo',
	priority: 'medium',
	assignee: '',
	tags: [],
};

export const createTaskFormInitialState = (task: Task | null | undefined): CreateTaskInput =>
	task
		? {
				title: task.title,
				description: task.description,
				status: task.status,
				priority: task.priority,
				assignee: task.assignee,
				tags: [...task.tags],
			}
		: TASK_FORM_INITIAL_FORM;

export const TASK_FORM_PRIORITY_OPTIONS: { value: TaskPriority; label: string; color: string }[] = [
	{ value: 'low', label: 'Low', color: 'text-emerald-600 dark:text-emerald-400' },
	{ value: 'medium', label: 'Medium', color: 'text-amber-600 dark:text-amber-400' },
	{ value: 'high', label: 'High', color: 'text-red-600 dark:text-red-400' },
];

const TASK_FORM_GRAY_DIVIDER_CLASS = 'border-t border-gray-100 dark:border-gray-700';
const TASK_FORM_CONTROL_TEXT_CLASS =
	'text-sm text-gray-900 placeholder-gray-400 dark:text-gray-100 dark:placeholder-gray-500';
const TASK_FORM_BUTTON_FOCUS_RING_CLASS = 'focus:outline-none focus-visible:ring-2';

export const TASK_FORM_SELECT_CHEVRON_CLASS =
	'pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400';

export const TASK_FORM_BASE_INPUT_CLASS =
	`w-full rounded-xl border bg-gray-50 px-4 py-2.5 ${TASK_FORM_CONTROL_TEXT_CLASS} transition-colors focus:bg-white focus:outline-none focus:ring-2 dark:bg-gray-700/60 dark:focus:bg-gray-700`;

export const TASK_FORM_ERROR_INPUT_CLASS =
	'border-red-400 focus:border-red-400 focus:ring-red-400/30 dark:border-red-500 dark:focus:ring-red-500/30';

export const TASK_FORM_DEFAULT_INPUT_CLASS =
	'border-gray-200 focus:border-blue-500 focus:ring-blue-500/20 dark:border-gray-600 dark:focus:border-blue-400 dark:focus:ring-blue-400/20';

export const getTaskFormInputClass = (hasError: boolean): string =>
	`${TASK_FORM_BASE_INPUT_CLASS} ${
		hasError ? TASK_FORM_ERROR_INPUT_CLASS : TASK_FORM_DEFAULT_INPUT_CLASS
	}`;

export const TASK_FORM_FORM_CLASS = 'flex flex-col gap-5';

export const TASK_FORM_FIELD_ERROR_CLASS =
	'mt-1.5 flex items-center gap-1 text-xs text-red-500 dark:text-red-400';

export const TASK_FORM_LABEL_CLASS =
	'mb-1.5 block text-sm font-semibold text-gray-700 dark:text-gray-200';

export const TASK_FORM_REQUIRED_MARK_CLASS = 'ml-1 text-red-500';

export const TASK_FORM_DIVIDER_CLASS = TASK_FORM_GRAY_DIVIDER_CLASS;

export const TASK_FORM_OPTIONAL_TEXT_CLASS =
	'text-xs font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-500';

export const TASK_FORM_TWO_COLUMN_GRID_CLASS = 'grid grid-cols-2 gap-4';

export const TASK_FORM_SELECT_WRAPPER_CLASS = 'relative';

export const TASK_FORM_TAG_CONTAINER_BASE_CLASS =
	'flex min-h-11 flex-wrap items-center gap-1.5 rounded-xl border bg-gray-50 px-3 py-2 transition-colors focus-within:bg-white focus-within:ring-2 dark:bg-gray-700/60 dark:focus-within:bg-gray-700';

export const TASK_FORM_TAG_CONTAINER_OPEN_CLASS =
	'border-blue-500 ring-2 ring-blue-500/20 dark:border-blue-400 dark:ring-blue-400/20';

export const TASK_FORM_TAG_CONTAINER_CLOSED_CLASS = 'border-gray-200 dark:border-gray-600';

export const getTaskFormTagContainerClass = (isOpen: boolean): string =>
	`${TASK_FORM_TAG_CONTAINER_BASE_CLASS} ${
		isOpen ? TASK_FORM_TAG_CONTAINER_OPEN_CLASS : TASK_FORM_TAG_CONTAINER_CLOSED_CLASS
	}`;

export const TASK_FORM_ACTIONS_ROW_CLASS =
	`flex items-center justify-between ${TASK_FORM_GRAY_DIVIDER_CLASS} pt-2`;

export const TASK_FORM_ACTIONS_GROUP_CLASS = 'flex gap-2';

export const TASK_FORM_SUBMIT_ERROR_CLASS = 'text-sm text-red-500 dark:text-red-400';

export const TASK_FORM_LOADING_SPINNER_CLASS =
	'h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent';

export const TASK_FORM_DELETE_BUTTON_CLASS =
	`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50 ${TASK_FORM_BUTTON_FOCUS_RING_CLASS} focus-visible:ring-red-500 dark:text-red-400 dark:hover:bg-red-900/30`;

export const TASK_FORM_CANCEL_BUTTON_CLASS =
	`rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 disabled:opacity-50 ${TASK_FORM_BUTTON_FOCUS_RING_CLASS} focus-visible:ring-blue-500 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700`;

export const TASK_FORM_SUBMIT_BUTTON_CLASS =
	'inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 dark:bg-blue-500 dark:hover:bg-blue-600 dark:focus:ring-offset-gray-800';

export const TASK_FORM_TAG_CHIP_CLASS =
	'inline-flex items-center gap-1 rounded-md bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-900/50 dark:text-blue-300';

export const TASK_FORM_TAG_CHIP_REMOVE_BUTTON_CLASS =
	'ml-0.5 rounded hover:text-blue-900 dark:hover:text-blue-100';

export const TASK_FORM_TAG_INPUT_CLASS =
	`min-w-30 flex-1 bg-transparent ${TASK_FORM_CONTROL_TEXT_CLASS} focus:outline-none`;

export const TASK_FORM_TAG_DROPDOWN_CLASS =
	'mt-1.5 flex flex-wrap gap-1.5 rounded-xl border border-gray-200 bg-white p-2.5 shadow-lg dark:border-gray-600 dark:bg-gray-800';

export const TASK_FORM_TAG_OPTION_BUTTON_CLASS =
	'rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300 dark:hover:border-blue-500 dark:hover:bg-blue-950/40 dark:hover:text-blue-300';

export const TASK_FORM_TAG_NO_MATCH_CLASS =
	'mt-1.5 text-xs text-gray-400 dark:text-gray-500';

export const CONFLICT_BANNER_ARIA_LABEL = 'External edit conflict';
export const CONFLICT_BANNER_DIFF_TABLE_ID = 'conflict-diff-table';
export const CONFLICT_BANNER_TITLE = 'Conflict Detected';
export const CONFLICT_BANNER_HEADING = CONFLICT_BANNER_TITLE;
export const CONFLICT_BANNER_KEEP_MINE_LABEL = 'Keep my draft';
export const CONFLICT_BANNER_ACCEPT_THEIRS_LABEL = 'Accept theirs';
export const CONFLICT_BANNER_KEEP_MINE_ACTION = 'keep-mine' as const;
export const CONFLICT_BANNER_ACCEPT_THEIRS_ACTION = 'accept-theirs' as const;
export const CONFLICT_BANNER_HIDE_DIFF_LABEL = 'Hide diff';
export const CONFLICT_BANNER_COMPARE_DIFF_LABEL_PREFIX = 'Compare changes';
export const CONFLICT_BANNER_OVERLAP_MESSAGE = 'Both you and {actor} changed the same field — review before choosing.';
export const CONFLICT_BANNER_DIFF_FIELD_HEADER = 'Field';
export const CONFLICT_BANNER_DIFF_ORIGINAL_HEADER = 'Original';
export const CONFLICT_BANNER_DIFF_YOURS_HEADER = 'Yours';
export const CONFLICT_BANNER_DIFF_THEIRS_SUFFIX = "'s";
export const CONFLICT_BANNER_EMPTY_VALUE = '—';
export const CONFLICT_BANNER_CHANGED_FIELD_TITLE = 'Both sides changed this field';
export const CONFLICT_BANNER_EDITED_THIS_TASK_LABEL = 'edited this task';
export const CONFLICT_BANNER_META_SEPARATOR = ' · ';
export const CONFLICT_BANNER_ACTOR_NAME_SPLIT = ' ';
export const CONFLICT_BANNER_WARNING_SYMBOL = '⚠';

export const CONFLICT_TIME_JUST_NOW_MAX_SECONDS = 5;
export const CONFLICT_TIME_MINUTE_MAX_SECONDS = 60;
export const CONFLICT_TIME_JUST_NOW_LABEL = 'just now';
export const CONFLICT_TIME_SECONDS_SUFFIX = 's ago';
export const CONFLICT_TIME_MINUTES_SUFFIX = 'm ago';

const CONFLICT_TABLE_HEAD_CELL_BASE_CLASS = 'px-3 py-2 text-xs font-semibold';
const CONFLICT_TABLE_HEAD_FIELD_COLOR_CLASS = 'text-gray-600';
const CONFLICT_TABLE_HEAD_ORIGINAL_COLOR_CLASS = 'text-gray-400';
const CONFLICT_TABLE_HEAD_YOURS_COLOR_CLASS = 'text-blue-600';
const CONFLICT_TABLE_HEAD_THEIRS_COLOR_CLASS = 'text-amber-600';

const CONFLICT_ACTION_BUTTON_BASE_CLASS = 'rounded-md px-3 py-1.5 text-xs font-medium shadow-sm';
const CONFLICT_ACTION_BUTTON_FOCUS_CLASS = 'focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-1';
const CONFLICT_ACTIONS_SURFACE_CLASS =
	'border-t border-amber-200 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-900/20';

export const CONFLICT_BANNER_ROW_CONFLICT_CLASS = 'bg-red-50';
export const CONFLICT_BANNER_ROW_DEFAULT_CLASS = '';
export const CONFLICT_BANNER_LABEL_CELL_CLASS = 'whitespace-nowrap px-3 py-2 text-xs font-medium text-gray-700';
export const CONFLICT_BANNER_WARN_MARK_CLASS = 'ml-1 text-red-500';
export const CONFLICT_BANNER_BASE_VALUE_CELL_CLASS = 'max-w-35 truncate px-3 py-2 text-xs text-gray-500';
export const CONFLICT_BANNER_VALUE_CELL_BASE_CLASS = 'max-w-35 truncate px-3 py-2 text-xs';
export const CONFLICT_BANNER_VALUE_CELL_CHANGED_CLASS = 'font-semibold text-blue-700';
export const CONFLICT_BANNER_VALUE_CELL_EXTERNAL_CHANGED_CLASS = 'font-semibold text-amber-700';
export const CONFLICT_BANNER_VALUE_CELL_DEFAULT_CLASS = 'text-gray-500';

export const getConflictRowClass = (isConflicting: boolean): string =>
	isConflicting ? CONFLICT_BANNER_ROW_CONFLICT_CLASS : CONFLICT_BANNER_ROW_DEFAULT_CLASS;

export const getConflictValueClass = (isChanged: boolean, changedClassName: string): string =>
	`${CONFLICT_BANNER_VALUE_CELL_BASE_CLASS} ${
		isChanged ? changedClassName : CONFLICT_BANNER_VALUE_CELL_DEFAULT_CLASS
	}`;

export const CONFLICT_BANNER_CONTAINER_CLASS =
	'mb-4 overflow-hidden rounded-lg border border-amber-300 bg-amber-50 shadow-sm dark:border-amber-700 dark:bg-amber-900/30';
export const CONFLICT_BANNER_HEADER_CLASS = 'flex items-start gap-3 p-4';
export const CONFLICT_BANNER_ICON_WRAP_CLASS =
	'flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-900/50';
export const CONFLICT_BANNER_ICON_CLASS = 'h-4 w-4 text-amber-600';
export const CONFLICT_BANNER_BODY_CLASS = 'min-w-0 flex-1';
export const CONFLICT_BANNER_TITLE_CLASS = 'text-sm font-semibold text-amber-800 dark:text-amber-300';
export const CONFLICT_BANNER_META_CLASS = 'mt-0.5 text-xs text-amber-700 dark:text-amber-400';
export const CONFLICT_BANNER_META_ACTOR_CLASS = 'font-medium';
export const CONFLICT_BANNER_OVERLAP_CLASS = 'mt-1 text-xs font-medium text-red-600';

export const CONFLICT_BANNER_ACTIONS_CLASS =
	`flex flex-wrap items-center gap-2 ${CONFLICT_ACTIONS_SURFACE_CLASS} px-4 py-3`;
export const CONFLICT_BANNER_KEEP_BUTTON_CLASS =
	`${CONFLICT_ACTION_BUTTON_BASE_CLASS} border border-amber-300 bg-white text-amber-800 hover:bg-amber-50 ${CONFLICT_ACTION_BUTTON_FOCUS_CLASS} dark:border-amber-600 dark:bg-gray-700 dark:text-amber-300 dark:hover:bg-gray-600`;
export const CONFLICT_BANNER_ACCEPT_BUTTON_CLASS =
	`${CONFLICT_ACTION_BUTTON_BASE_CLASS} bg-amber-600 text-white hover:bg-amber-700 ${CONFLICT_ACTION_BUTTON_FOCUS_CLASS}`;
export const CONFLICT_BANNER_TOGGLE_BUTTON_CLASS =
	`ml-auto inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-xs font-medium text-amber-700 underline-offset-2 hover:underline ${CONFLICT_ACTION_BUTTON_FOCUS_CLASS}`;
export const CONFLICT_BANNER_TOGGLE_ICON_BASE_CLASS = 'h-3.5 w-3.5 transition-transform';
export const CONFLICT_BANNER_TOGGLE_ICON_OPEN_CLASS = 'rotate-90';

export const CONFLICT_BANNER_TABLE_WRAP_CLASS =
	'max-h-48 overflow-auto border-t border-amber-200 bg-white dark:border-amber-700 dark:bg-gray-800';
export const CONFLICT_BANNER_TABLE_CLASS = 'w-full text-left';
export const CONFLICT_BANNER_TABLE_HEAD_CLASS = 'sticky top-0 bg-gray-50';
export const CONFLICT_BANNER_HEAD_FIELD_CLASS =
	`${CONFLICT_TABLE_HEAD_CELL_BASE_CLASS} ${CONFLICT_TABLE_HEAD_FIELD_COLOR_CLASS}`;
export const CONFLICT_BANNER_HEAD_ORIGINAL_CLASS =
	`${CONFLICT_TABLE_HEAD_CELL_BASE_CLASS} ${CONFLICT_TABLE_HEAD_ORIGINAL_COLOR_CLASS}`;
export const CONFLICT_BANNER_HEAD_YOURS_CLASS =
	`${CONFLICT_TABLE_HEAD_CELL_BASE_CLASS} ${CONFLICT_TABLE_HEAD_YOURS_COLOR_CLASS}`;
export const CONFLICT_BANNER_HEAD_THEIRS_CLASS =
	`${CONFLICT_TABLE_HEAD_CELL_BASE_CLASS} ${CONFLICT_TABLE_HEAD_THEIRS_COLOR_CLASS}`;
export const CONFLICT_BANNER_TABLE_BODY_CLASS = 'divide-y divide-gray-100';
