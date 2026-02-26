import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
  type DragCancelEvent,
  type Announcements,
} from '@dnd-kit/core';
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import type {
  Task,
  TaskStatus,
  ColumnOrders,
  UseDragAndDropOptions,
} from '../types';
import {
  COLUMNS,
  DND_COLUMN_STATUSES,
  DND_FALLBACK_COLUMN_TITLE,
  DND_POINTER_ACTIVATION_DISTANCE,
} from '../constants';

export type { ColumnOrders, UseDragAndDropOptions };

const STATUSES: readonly TaskStatus[] = DND_COLUMN_STATUSES;

/** Empty `ColumnOrders` map — one empty id array per status. */
const createEmptyOrders = (): ColumnOrders => ({
  'todo': [],
  'in-progress': [],
  done: [],
});

/** Empty task-group map — one empty `Task[]` per status. */
const createEmptyTaskGroups = (): Record<TaskStatus, Task[]> => ({
  'todo': [],
  'in-progress': [],
  done: [],
});

/** Returns `true` when `value` is a valid `TaskStatus` column id. */
const isTaskStatus = (value: string): value is TaskStatus =>
  STATUSES.includes(value as TaskStatus);

/** Reads the dragged task's title from dnd-kit metadata for screen-reader announcements. */
const getDragTaskTitle = (active: DragStartEvent['active'] | DragOverEvent['active'] | DragEndEvent['active'] | DragCancelEvent['active']) =>
  (active.data.current as { task?: Task })?.task?.title ?? String(active.id);

/** Resolves a column's display title from either a column id or task card id. */
const getColumnTitle = (dropId: string, orders: ColumnOrders): string => {
  const direct = COLUMNS.find((column) => column.id === dropId)?.title;
  if (direct) return direct;

  const containing = COLUMNS.find((column) => orders[column.id].includes(dropId))?.title;
  return containing ?? DND_FALLBACK_COLUMN_TITLE;
};

/** Resolves the destination `TaskStatus` from a drop target id (column id or task card id). */
const resolveDropColumn = (dropId: string, orders: ColumnOrders): TaskStatus | null =>
  isTaskStatus(dropId) ? dropId : findColumn(dropId, orders);

/** Reorders a task within the same column. */
const moveWithinColumn = (
  orders: ColumnOrders,
  status: TaskStatus,
  activeId: string,
  overId: string,
): ColumnOrders => {
  const currentOrder = orders[status];
  const fromIndex = currentOrder.indexOf(activeId);
  const toIndex = currentOrder.indexOf(overId);

  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return orders;
  }

  return {
    ...orders,
    [status]: arrayMove(currentOrder, fromIndex, toIndex),
  };
};

/** Moves a task to another column, inserting at the hovered position or appending if over empty space. */
const moveAcrossColumns = (
  orders: ColumnOrders,
  fromStatus: TaskStatus,
  toStatus: TaskStatus,
  activeId: string,
  overId: string,
): ColumnOrders => {
  const source = orders[fromStatus].filter((id) => id !== activeId);
  const target = [...orders[toStatus]];
  const overIndex = target.indexOf(overId);

  if (overIndex >= 0) target.splice(overIndex, 0, activeId);
  else target.push(activeId);

  return {
    ...orders,
    [fromStatus]: source,
    [toStatus]: target,
  };
};

export interface UseDragAndDropReturn {
  sensors: ReturnType<typeof useSensors>;
  activeTask: Task | null;
  tasksByColumn: Record<TaskStatus, Task[]>;
  announcements: Announcements;
  handleDragStart: (e: DragStartEvent) => void;
  handleDragOver: (e: DragOverEvent) => void;
  handleDragEnd: (e: DragEndEvent) => void;
  handleDragCancel: (e: DragCancelEvent) => void;
}

/** Builds a `ColumnOrders` snapshot from a flat task list, grouped by status. */
export function buildColumnOrders(tasks: Task[]): ColumnOrders {
  const orders = createEmptyOrders();
  for (const task of tasks) orders[task.status].push(task.id);
  return orders;
}

/**
 * Reconciles a local `ColumnOrders` draft against the current task list:
 * preserves existing order, removes deleted/filtered ids, appends new ones.
 *
 * Must NOT be called during an active drag — it re-bins by `task.status` and
 * would snap the card back to its source column before the store updates.
 */
export function syncColumnOrders(prev: ColumnOrders, tasks: Task[]): ColumnOrders {
  const next = createEmptyOrders();

  for (const status of STATUSES) {
    const idsForStatus = new Set(tasks.filter((task) => task.status === status).map((task) => task.id));
    const kept = prev[status].filter((id) => idsForStatus.has(id));
    const keptSet = new Set(kept);
    const appended = [...idsForStatus].filter((id) => !keptSet.has(id));

    next[status] = [...kept, ...appended];
  }

  return next;
}

/** Returns the `TaskStatus` of the column that contains `id`, or `null` if not found. */
export function findColumn(id: string, orders: ColumnOrders): TaskStatus | null {
  for (const status of STATUSES) {
    if (orders[status].includes(id)) return status;
  }
  return null;
}

/**
 * Manages Kanban drag-and-drop: sensors, live column-order preview,
 * cross-column persistence via `onMoveTask`, and accessibility announcements.
 */
export function useDragAndDrop({
  tasks,
  onMoveTask,
}: UseDragAndDropOptions): UseDragAndDropReturn {
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [columnOrders, setColumnOrders] = useState<ColumnOrders>(() =>
    buildColumnOrders(tasks),
  );

  // Keep `columnOrders` fresh when tasks change outside of a drag (load, filter,
  // undo/redo, realtime). Skipped during drag to preserve the in-progress preview.
  // `isDragging` is omitted from deps intentionally — react only to task changes.
  const isDragging = activeTask !== null;
  useEffect(() => {
    if (!isDragging) {
      setColumnOrders((prev) => syncColumnOrders(prev, tasks));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks]);

  // During drag: read `columnOrders` directly (only prune removed ids) so the
  // preview isn't snapped back by `syncColumnOrders` before the store updates.
  // At rest: run `syncColumnOrders` to pick up any external status changes.
  const syncedColumnOrders = useMemo(() => {
    if (isDragging) {
      const validIds = new Set(tasks.map((t) => t.id));
      return {
        todo: columnOrders.todo.filter((id) => validIds.has(id)),
        'in-progress': columnOrders['in-progress'].filter((id) => validIds.has(id)),
        done: columnOrders.done.filter((id) => validIds.has(id)),
      } satisfies ColumnOrders;
    }
    return syncColumnOrders(columnOrders, tasks);
  }, [isDragging, columnOrders, tasks]);

  // Minimum drag distance prevents accidental drags on click.
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: DND_POINTER_ACTIVATION_DISTANCE },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  /** WCAG 2.1 §4.1.3 status-message announcements for each drag lifecycle event. */
  const announcements: Announcements = useMemo(
    () => ({
      onDragStart({ active }) {
        return `Picked up task: ${getDragTaskTitle(active)}`;
      },
      onDragOver({ active, over }) {
        const title = getDragTaskTitle(active);
        if (!over) return `Task ${title} is no longer over a drop area`;
        return `Task ${title} is over ${getColumnTitle(String(over.id), syncedColumnOrders)}`;
      },
      onDragEnd({ active, over }) {
        const title = getDragTaskTitle(active);
        if (!over) return `Task ${title} was dropped`;
        return `Dropped task ${title} into ${getColumnTitle(String(over.id), syncedColumnOrders)}`;
      },
      onDragCancel({ active }) {
        return `Dragging cancelled. Task ${getDragTaskTitle(active)} returned to its original position`;
      },
    }),
    [syncedColumnOrders],
  );

  /** Ordered `Task[]` per column, derived from `syncedColumnOrders` for rendering. */
  const tasksByColumn = useMemo(() => {
    const taskMap = new Map(tasks.map((task) => [task.id, task]));
    const grouped = createEmptyTaskGroups();

    for (const status of STATUSES) {
      grouped[status] = syncedColumnOrders[status]
        .map((taskId) => taskMap.get(taskId))
        .filter(Boolean) as Task[];
    }

    return grouped;
  }, [tasks, syncedColumnOrders]);

  /** Captures the dragged task for the `DragOverlay` ghost card. */
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = (event.active.data.current as { task?: Task })?.task ?? null;
    setActiveTask(task);
  }, []);

  // Updates the local order draft each frame for immediate visual feedback.
  // Uses `prev` directly — running `syncColumnOrders` here would re-bin the
  // card back to its source column before the store optimistic update fires.
  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const activeId = String(active.id);
      const overId = String(over.id);

      setColumnOrders((prev) => {
        const fromStatus = findColumn(activeId, prev);
        const toStatus = resolveDropColumn(overId, prev);

        if (!fromStatus || !toStatus) return prev;

        if (fromStatus === toStatus) {
          return moveWithinColumn(prev, fromStatus, activeId, overId);
        }

        return moveAcrossColumns(prev, fromStatus, toStatus, activeId, overId);
      });
    },
    [],
  );

  // Persists cross-column moves to the store on drop.
  // Intra-column reorders are local-only and intentionally not saved.
  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveTask(null);
      if (!over) return;

      const draggedTask = (active.data.current as { task?: Task })?.task;
      if (!draggedTask) return;

      const targetColumn = resolveDropColumn(String(over.id), syncedColumnOrders)
        ?? findColumn(String(active.id), syncedColumnOrders);

      if (!targetColumn || targetColumn === draggedTask.status) return;

      void onMoveTask(draggedTask.id, targetColumn).catch(() => {
      });
    },
    [onMoveTask, syncedColumnOrders],
  );

  /** Discards any in-progress preview and restores canonical order on drag cancel. */
  const handleDragCancel = useCallback(() => {
    setActiveTask(null);
    setColumnOrders(buildColumnOrders(tasks));
  }, [tasks]);

  return {
    sensors,
    activeTask,
    tasksByColumn,
    announcements,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
  };
}
