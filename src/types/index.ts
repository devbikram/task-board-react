/** Task lifecycle status. */
export type TaskStatus = 'todo' | 'in-progress' | 'done';

/** Task priority level. */
export type TaskPriority = 'low' | 'medium' | 'high';

/** Task entity. */
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  tags: string[];
  createdAt: number;
  updatedAt: number;
}

export type CreateTaskInput = Omit<Task, 'id' | 'createdAt' | 'updatedAt'>;
export type TaskUpdateFields = Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>>;
export type TaskUpdatePayload = TaskUpdateFields & { id: string };
export type TaskUpdatableField = keyof TaskUpdateFields;

/** Board column metadata. */
export interface Column {
  id: TaskStatus;
  title: string;
}

/** Active task filters. */
export interface TaskFilterState {
  search: string;
  priority: TaskPriority | 'all';
  assignee: string;
}

export type SortOption = 'createdAt' | 'priority' | 'title';

/** Generic API result union. */
export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

/** Realtime task event union. */
export type RealtimeEvent =
  | { type: 'task-created'; task: Task }
  | { type: 'task-updated'; task: Task }
  | { type: 'task-deleted'; taskId: string }
  | { type: 'task-moved'; taskId: string; newStatus: TaskStatus };

/** Field-level conflict diff. */
export interface FieldDiff {
  field: TaskUpdatableField;
  label: string;
  baseValue: string;
  localValue: string;
  externalValue: string;
  localChanged: boolean;
  externalChanged: boolean;
}

/** Active conflict metadata. */
export interface ConflictInfo {
  baseTask: Task;
  externalTask: Task;
  actor: string;
  description: string;
  detectedAt: number;
}

/** Undo/redo history record. */
export interface HistoryEntry {
  id: string;
  taskId: string;
  label: string;
  before: Task;
  after: Task;
  timestamp: number;
}

export type {
  Toast,
  TaskSlice,
  SelectionSlice,
  FilterSlice,
  ToastSlice,
  ConflictSlice,
  HistorySlice,
  TaskActions,
  SelectionActions,
  FilterActions,
  ToastActions,
  ConflictActions,
  HistoryActions,
  TaskStore,
} from './taskStore';

export type { TaskApiConfig } from './taskApi';
export type { Primitive, TranslationParams, Join, LeafPaths } from './i18n';
export type {
  UndoRedoShortcutLabels,
  BadgeProps,
  EmptyStateProps,
  AppHeaderProps,
  ModalProps,
  ErrorBoundaryProps,
} from './ui';
export type { TaskModalProps, TaskFormProps, ConflictBannerProps } from './taskForm';
export type {
  ColumnOrders,
  UseDragAndDropOptions,
  TaskFieldChange,
  ExternalChangeEvent,
  ApplyResult,
  RealtimeSimulationOptions,
} from './hooks';
