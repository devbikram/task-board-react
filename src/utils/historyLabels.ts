import type { Task, TaskStatus } from '../types';
import {
  HISTORY_CHANGE_PRIORITY_PREFIX,
  COLUMNS,
  HISTORY_DEFAULT_UPDATE_LABEL,
  HISTORY_EDIT_DESCRIPTION_LABEL,
  HISTORY_GENERIC_TITLE_MAX_LENGTH,
  HISTORY_GENERIC_UPDATE_PREFIX,
  HISTORY_MOVE_TO_PREFIX,
  HISTORY_REASSIGN_PREFIX,
  HISTORY_RENAME_TASK_LABEL,
} from '../constants';

const STATUS_LABELS: Record<TaskStatus, string> = COLUMNS.reduce(
  (acc, column) => {
    acc[column.id] = column.title;
    return acc;
  },
  {} as Record<TaskStatus, string>,
);

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * Truncates long task titles so undo/redo labels stay compact and scannable.
 *
 * Why: history chips and tooltips have limited space, and overflowing titles
 * reduce readability when users rapidly inspect recent actions.
 */
function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? `${value.slice(0, maxLength)}…` : value;
}

/** Return a concise undo/redo label for a task change. */
export function describeTaskChange(before: Task, after: Task): string {
  let firstChangeLabel: string | null = null;
  let changeCount = 0;

  const registerChange = (label: string) => {
    changeCount += 1;
    if (firstChangeLabel === null) {
      firstChangeLabel = label;
    }
  };

  if (before.status !== after.status) {
    registerChange(`${HISTORY_MOVE_TO_PREFIX} ${STATUS_LABELS[after.status] ?? after.status}`);
  }

  if (before.priority !== after.priority) {
    registerChange(`${HISTORY_CHANGE_PRIORITY_PREFIX} ${capitalize(after.priority)}`);
  }

  if (before.assignee !== after.assignee) {
    registerChange(`${HISTORY_REASSIGN_PREFIX} ${after.assignee}`);
  }

  if (before.title !== after.title) {
    registerChange(HISTORY_RENAME_TASK_LABEL);
  }

  if (before.description !== after.description) {
    registerChange(HISTORY_EDIT_DESCRIPTION_LABEL);
  }

  if (changeCount === 1 && firstChangeLabel) {
    return firstChangeLabel;
  }

  if (changeCount > 1) {
    return `${HISTORY_GENERIC_UPDATE_PREFIX} '${truncate(after.title, HISTORY_GENERIC_TITLE_MAX_LENGTH)}'`;
  }

  return HISTORY_DEFAULT_UPDATE_LABEL;
}
