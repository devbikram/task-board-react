/**
 * Board with drag-and-drop and per-column fault isolation.
 *
 * Performance relies on selector memoization and structural sharing
 * from `useDragAndDrop`, so unchanged columns retain references and
 * can skip re-rendering.
 */

import React, { useCallback } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  type DropAnimation,
  defaultDropAnimationSideEffects,
} from '@dnd-kit/core';
import type { Task } from '../../types';
import {
  BOARD_EMPTY_SEARCH_QUERY,
  BOARD_PROFILER_DISABLE_KEY,
  BOARD_PROFILER_FRAME_BUDGET_MS,
  BOARD_PROFILER_ID,
  BOARD_PROFILER_LOG_PREFIX,
  BOARD_REGION_ARIA_LABEL,
  COLUMNS,
} from '../../constants';
import { useFilteredTasks } from '../../store/selectors';
import { useTaskStore } from '../../store/taskStore';
import { useDragAndDrop } from '../../hooks/useDragAndDrop.ts';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { ErrorBoundary, ColumnFallback } from '../UI/ErrorBoundary';

// Dev-only profiler logger for render phases slower than one frame.
// Silence by setting localStorage key: disableProfiler=1.
const onProfilerRender: React.ProfilerOnRenderCallback = (
  id, phase, actualDuration,
) => {
  if (
    import.meta.env.DEV &&
    actualDuration > BOARD_PROFILER_FRAME_BUDGET_MS &&
    !localStorage.getItem(BOARD_PROFILER_DISABLE_KEY)
  ) {
    console.debug(`${BOARD_PROFILER_LOG_PREFIX} <${id}> ${phase} — ${actualDuration.toFixed(1)} ms`);
  }
};

/* Smooth drop animation to avoid release snap. */
const DROP_ANIMATION: DropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({
    styles: { active: { opacity: '0.4' } },
  }),
};

interface BoardProps {
  onEditTask: (task: Task) => void;
}

export const Board: React.FC<BoardProps> = React.memo(({ onEditTask }) => {
  const filteredTasks = useFilteredTasks();
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);

  const {
    sensors,
    activeTask,
    tasksByColumn,
    announcements,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  } = useDragAndDrop({ tasks: filteredTasks, onMoveTask: moveTaskStatus });

  // Overlay card is non-interactive.
  const noopEdit = useCallback(() => {}, []);

  return (
    <React.Profiler id={BOARD_PROFILER_ID} onRender={onProfilerRender}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        accessibility={{ announcements }}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="h-full flex flex-col gap-4 p-4 md:flex-row md:overflow-x-auto" role="region" aria-label={BOARD_REGION_ARIA_LABEL}>
          {COLUMNS.map((col) => (
            // Errors are isolated per column so one failure does not collapse the board.
            <ErrorBoundary
              key={col.id}
              fallback={(_err, reset) => (
                <ColumnFallback title={col.title} onRetry={reset} />
              )}
            >
              <Column
                id={col.id}
                title={col.title}
                tasks={tasksByColumn[col.id]}
                count={tasksByColumn[col.id].length}
                onEditTask={onEditTask}
              />
            </ErrorBoundary>
          ))}
        </div>

        <DragOverlay dropAnimation={DROP_ANIMATION}>
          {activeTask ? (
            <div className="rotate-2 scale-105 cursor-grabbing opacity-95 drop-shadow-xl">
              <TaskCard
                task={activeTask}
                onEdit={noopEdit}
                isPending={false}
                searchQuery={BOARD_EMPTY_SEARCH_QUERY}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </React.Profiler>
  );
});

Board.displayName = 'Board';
