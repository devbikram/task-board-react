/**
 * Virtualized Kanban column.
 *
 * Key behaviors:
 * - Renders only visible cards via `@tanstack/react-virtual`.
 * - Uses column-scoped pending selectors to avoid unrelated rerenders.
 * - Preserves stable sortable IDs to prevent unnecessary DnD re-registration.
 */

import React, { useRef, useCallback, useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useVirtualizer } from '@tanstack/react-virtual';
import type { Task, TaskStatus } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import { usePendingTaskIdsForTasks, useSearchQuery } from '../../store/selectors';
import {
  COLUMN_COLORS,
  COLUMN_DOT_COLORS,
  COLUMN_EMPTY_STATE_DESCRIPTION,
  COLUMN_EMPTY_STATE_TITLE,
  COLUMN_ESTIMATED_CARD_HEIGHT,
  COLUMN_LOADING_LABEL_PREFIX,
  COLUMN_LOADING_LABEL_SUFFIX,
  COLUMN_PLURAL_SUFFIX,
  COLUMN_SKELETON_COUNTS,
  COLUMN_SKELETON_KEY_PREFIX,
  COLUMN_TASK_LABEL,
} from '../../constants';
import { TaskCard } from './TaskCard';
import { TaskCardSkeleton } from './TaskCardSkeleton';
import { EmptyState } from '../UI/EmptyState';
import { useRenderCount } from '../../utils/debugRenderLog';

interface ColumnProps {
  id: TaskStatus;
  title: string;
  tasks: Task[];
  count: number;
  onEditTask: (task: Task) => void;
}

export const Column: React.FC<ColumnProps> = React.memo(({ id, title, tasks, count, onEditTask }) => {
  useRenderCount('Column');

  const { setNodeRef, isOver } = useDroppable({ id });
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const pendingTaskIds = usePendingTaskIdsForTasks(tasks);
  const isLoading = useTaskStore((s) => s.isLoading);
  const searchQuery = useSearchQuery();

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: tasks.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => COLUMN_ESTIMATED_CARD_HEIGHT,
    // Render a small offscreen buffer for smooth scrolling.
    overscan: 5,
  });

  /** Stable sortable IDs to avoid unnecessary dnd-kit registry churn. */
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);

  /** Stable edit callback passed to cards. */
  const handleEditTask = useCallback(
    (task: Task) => onEditTask(task),
    [onEditTask],
  );

  /** Combined ref for dnd-kit and virtualizer scroll container. */
  const setScrollRef = useCallback(
    (node: HTMLDivElement | null) => {
      setNodeRef(node);
      scrollContainerRef.current = node;
    },
    [setNodeRef],
  );

  return (
    <section
      aria-labelledby={`column-heading-${id}`}
      className={`flex h-full w-full flex-col rounded-xl border border-gray-200 border-t-4 bg-white shadow-sm transition-shadow dark:border-gray-700 dark:bg-gray-800 md:min-w-72 md:flex-1 ${
        COLUMN_COLORS[id]
      } ${isOver ? 'ring-2 ring-blue-300 ring-offset-2 bg-blue-50/40 dark:ring-blue-500 dark:ring-offset-gray-900 dark:bg-blue-950/30' : ''}`}
    >
      <div className="flex items-center gap-2 px-4 py-3">
        <span className={`h-2.5 w-2.5 rounded-full ${COLUMN_DOT_COLORS[id]}`} aria-hidden="true" />
        <h2 id={`column-heading-${id}`} className="text-sm font-semibold text-gray-800 dark:text-gray-200">{title}</h2>
        <span
          className="ml-auto rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-300"
          aria-label={`${count} ${COLUMN_TASK_LABEL}${count !== 1 ? COLUMN_PLURAL_SUFFIX : ''}`}
        >
          {count}
        </span>
      </div>

      <div
        ref={setScrollRef}
        className="custom-scrollbar flex-1 overflow-y-auto px-3 pb-3"
        style={{ minHeight: 0 }}
      >
        {isLoading ? (
          <div
            className="flex flex-col gap-2 pt-1"
            aria-busy="true"
            aria-label={`${COLUMN_LOADING_LABEL_PREFIX} ${title} ${COLUMN_LOADING_LABEL_SUFFIX}`}
          >
            {Array.from({ length: COLUMN_SKELETON_COUNTS[id] }).map((_, i) => (
              <TaskCardSkeleton key={`${COLUMN_SKELETON_KEY_PREFIX}-${id}-${i}`} />
            ))}
          </div>
        ) : (
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <EmptyState title={COLUMN_EMPTY_STATE_TITLE} description={COLUMN_EMPTY_STATE_DESCRIPTION} />
          ) : (
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {virtualizer.getVirtualItems().map((virtualItem) => {
                const task = tasks[virtualItem.index];
                return (
                  <div
                    key={task.id}
                    data-index={virtualItem.index}
                    ref={virtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${virtualItem.start}px)`,
                    }}
                  >
                    <div className="pb-2">
                      <TaskCard
                        task={task}
                        onEdit={handleEditTask}
                        isPending={pendingTaskIds.has(task.id)}
                        searchQuery={searchQuery}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </SortableContext>
        )}
      </div>
    </section>
  );
});

Column.displayName = 'Column';
