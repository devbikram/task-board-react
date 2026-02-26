export const TASK_API_DEFAULT_DELAY_MS = 2_000;
export const TASK_API_DEFAULT_FAILURE_RATE = 0.1;

const TASK_API_FAILED_PREFIX = 'Failed to';
const TASK_API_RETRY_SUFFIX = 'Please try again.';
const taskApiFailureMessage = (action: string): string =>
  `${TASK_API_FAILED_PREFIX} ${action}. ${TASK_API_RETRY_SUFFIX}`;

export const TASK_API_MESSAGES = {
  fetchFailed: taskApiFailureMessage('fetch tasks'),
  createFailed: taskApiFailureMessage('create task'),
  updateFailed: taskApiFailureMessage('update task'),
  deleteFailed: taskApiFailureMessage('delete task'),
  taskNotFound: 'Task not found.',
} as const;
