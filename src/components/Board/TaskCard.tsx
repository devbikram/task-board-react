/**
 * Draggable task card.
 *
 * Rerenders are bounded by explicit memo-comparator checks and stable
 * props from parent columns.
 */

import React, { useCallback, useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, TaskPriority } from '../../types';
import {
  formatTaskCardAriaLabel,
  PRIORITY_ACCENT,
  PRIORITY_PILL,
  STATUS_BADGE_STYLES,
  STATUS_LABELS,
  TASK_CARD_ASSIGNEE_SPLIT_DELIMITER,
  TASK_CARD_DATE_FORMAT,
  TASK_CARD_DATE_LOCALE,
  TASK_CARD_EDIT_KEY,
  TASK_CARD_SAVING_ARIA_LABEL,
  TASK_CARD_SAVING_SR_TEXT,
} from '../../constants';
import { highlightMatch } from '../../utils/filterHelpers';
import { useRenderCount } from '../../utils/debugRenderLog';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  /** Whether this task has an in-flight optimistic mutation (spinner). */
  isPending: boolean;
  /** Current search query for title/description highlighting. */
  searchQuery: string;
}

/** Priority icons */
const PRIORITY_ICON: Record<TaskPriority, React.ReactNode> = {
  high: (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z" />
    </svg>
  ),
  medium: (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 13h18v-2H3v2zm0 5h18v-2H3v2zM3 6v2h18V6H3z" />
    </svg>
  ),
  low: (
    <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20 12l-1.41-1.41L13 16.17V4h-2v12.17l-5.58-5.59L4 12l8 8 8-8z" />
    </svg>
  ),
};

/** Consistent avatar background per assignee name */
const AVATAR_PALETTE = [
  'bg-violet-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500',
  'bg-rose-500',   'bg-indigo-500', 'bg-teal-500',  'bg-orange-500',
];
const avatarColor = (name: string) =>
  AVATAR_PALETTE[name.charCodeAt(0) % AVATAR_PALETTE.length];

/** Format a timestamp into "Jan 5" style */
const fmtDate = (ts: number) =>
  new Date(ts).toLocaleDateString(TASK_CARD_DATE_LOCALE, TASK_CARD_DATE_FORMAT);

/** Build initials from a full name ("Alice Johnson" → "AJ") */
const initials = (name: string) =>
  name
    .split(TASK_CARD_ASSIGNEE_SPLIT_DELIMITER)
    .map((w) => w[0])
    .join('');

/**
 * Explicit comparator for React.memo.
 * Task and handler use reference equality; primitive fields use value equality.
 */
function areTaskCardPropsEqual(
  prev: TaskCardProps,
  next: TaskCardProps,
): boolean {
  return (
    prev.task === next.task &&
    prev.onEdit === next.onEdit &&
    prev.isPending === next.isPending &&
    prev.searchQuery === next.searchQuery
  );
}

export const TaskCard: React.FC<TaskCardProps> = React.memo(
  ({ task, onEdit, isPending, searchQuery }) => {
    useRenderCount('TaskCard');

    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({ id: task.id, data: { task } });

    const style: React.CSSProperties = {
      transform: CSS.Transform.toString(transform),
      transition,
    };

    const handleClick = useCallback(() => {
      // Prevent accidental click after a drag ends
      if (!isDragging) onEdit(task);
    }, [task, onEdit, isDragging]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent) => {
        // Only intercept Enter — Space is reserved for dnd-kit's KeyboardSensor
        // (Space initiates/confirms a drag). Binding both would fire simultaneously.
        if (e.key === TASK_CARD_EDIT_KEY) {
          e.preventDefault();
          onEdit(task);
        }
      },
      [task, onEdit],
    );

    // Memoized derived values; each recomputes only when its own dependencies change.
    const titleHighlighted = useMemo(
      () => highlightMatch(task.title, searchQuery),
      [task.title, searchQuery],
    );
    const descHighlighted = useMemo(
      () => (task.description ? highlightMatch(task.description, searchQuery) : null),
      [task.description, searchQuery],
    );
    // Stable derived values for immutable task fields.
    const formattedDate    = useMemo(() => fmtDate(task.createdAt),    [task.createdAt]);
    const assigneeInitials = useMemo(() => initials(task.assignee),    [task.assignee]);
    const avatarBg         = useMemo(() => avatarColor(task.assignee), [task.assignee]);

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        className={`group relative cursor-grab rounded-xl border-l-4 bg-white shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 active:cursor-grabbing dark:bg-gray-800/90 dark:shadow-gray-900/40 dark:hover:shadow-lg ${
          isDragging
            ? 'border-l-gray-300 border-y border-r border-dashed border-gray-300 bg-transparent opacity-40 shadow-none dark:border-gray-600 dark:bg-transparent pointer-events-none'
            : `${PRIORITY_ACCENT[task.priority]} border-y border-r border-gray-200/80 dark:border-gray-700/60`
        } ${isPending ? 'opacity-60' : ''}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={formatTaskCardAriaLabel(
          task.title,
          STATUS_LABELS[task.status],
          task.priority,
          task.assignee,
        )}
      >
        {isPending && (
          <div className="absolute right-2.5 top-2.5" role="status" aria-label={TASK_CARD_SAVING_ARIA_LABEL}>
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" aria-hidden="true" />
            <span className="sr-only">{TASK_CARD_SAVING_SR_TEXT}</span>
          </div>
        )}

        <div className="px-4 py-3.5 flex flex-col gap-2.5">

          <div className="flex items-center justify-between gap-2">
            <div className={`flex items-center gap-1.5 text-[11px] font-semibold tracking-wide ${STATUS_BADGE_STYLES[task.status].text}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_BADGE_STYLES[task.status].dot}`} aria-hidden="true" />
              {STATUS_LABELS[task.status]}
            </div>

            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${PRIORITY_PILL[task.priority]}`}>
              {PRIORITY_ICON[task.priority]}
              {task.priority}
            </span>
          </div>

          <h3 className="text-sm font-bold leading-snug text-gray-900 line-clamp-2 dark:text-gray-50">
            {titleHighlighted}
          </h3>

          {task.description && (
            <p className="text-xs leading-relaxed text-gray-600 line-clamp-2 dark:text-gray-400">
              {descHighlighted}
            </p>
          )}

          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-700 dark:bg-gray-700/80 dark:text-gray-400"
                >
                  {tag}
                </span>
              ))}
              {task.tags.length > 3 && (
                <span className="rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600 dark:bg-gray-700/80 dark:text-gray-500">
                  +{task.tags.length - 3}
                </span>
              )}
            </div>
          )}

          <div className="border-t border-gray-200 dark:border-gray-700/60" />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${avatarBg}`}
                aria-hidden="true"
              >
                {assigneeInitials}
              </div>
              <span className="truncate text-xs font-medium text-gray-700 dark:text-gray-300">
                {task.assignee}
              </span>
            </div>

            <span className="shrink-0 text-[11px] text-gray-400 dark:text-gray-500">
              {formattedDate}
            </span>
          </div>

        </div>
      </div>
    );
  },
  areTaskCardPropsEqual,
);

TaskCard.displayName = 'TaskCard';
