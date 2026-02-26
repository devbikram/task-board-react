export const STORE_MESSAGES = {
  fetchFailed: 'Failed to fetch tasks. Please try again.',
  createSuccess: 'Task created',
  createFailed: 'Failed to create task.',
  updateFailed: 'Failed to update task.',
  deleteSuccess: 'Task deleted',
  deleteFailed: 'Failed to delete task.',
  moveFailed: 'Failed to move task.',
  undoBlockedPending: 'Cannot undo while task is saving',
  undoBlockedDeleted: 'Cannot undo: task was deleted',
  undoFailed: 'Undo failed.',
  redoBlockedPending: 'Cannot redo while task is saving',
  redoBlockedDeleted: 'Cannot redo: task was deleted',
  redoFailed: 'Redo failed.',
} as const;

export const formatMoveFailed = (error: string) => `Move failed: ${error}`;
export const formatMoveSuccess = (taskTitle: string, fromStatus: string, toStatus: string) =>
  `"${taskTitle}" moved from ${fromStatus} to ${toStatus}`;
export const formatUndoSuccess = (label: string) => `Undone: ${label}`;
export const formatUndoFailed = (error: string) => `Undo failed: ${error}`;
export const formatRedoSuccess = (label: string) => `Redone: ${label}`;
export const formatRedoFailed = (error: string) => `Redo failed: ${error}`;
