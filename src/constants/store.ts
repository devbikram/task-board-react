import type { TaskFilterState } from '../types';

export const TASK_STORE_DEFAULT_FILTERS: TaskFilterState = {
  search: '',
  priority: 'all',
  assignee: '',
};

export const TASK_STORE_MAX_HISTORY = 50;
export const TASK_STORE_TOAST_AUTO_DISMISS_MS = 3000;
export const TASK_STORE_FETCH_RETRY_ATTEMPTS = 3;
export const TASK_STORE_FETCH_RETRY_DELAY_MS = 800;
export const TASK_STORE_DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.';
