import type {
  Task,
  CreateTaskInput,
  TaskUpdatePayload,
  TaskFilterState,
  SortOption,
  TaskStatus,
  ConflictInfo,
  HistoryEntry,
} from './index';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export interface TaskSlice {
  tasks: Task[];
  pendingTaskIds: Set<string>;
  isLoading: boolean;
  error: string | null;
}

export interface SelectionSlice {
  selectedTask: Task | null;
}

export interface FilterSlice {
  filters: TaskFilterState;
  sortBy: SortOption;
}

export interface ToastSlice {
  toasts: Toast[];
}

export interface ConflictSlice {
  conflict: ConflictInfo | null;
}

export interface HistorySlice {
  past: HistoryEntry[];
  future: HistoryEntry[];
}

export interface TaskActions {
  fetchTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (input: TaskUpdatePayload) => Promise<boolean>;
  deleteTask: (id: string) => Promise<boolean>;
  moveTaskStatus: (id: string, newStatus: TaskStatus) => Promise<boolean>;
}

export interface SelectionActions {
  selectTask: (task: Task | null) => void;
}

export interface FilterActions {
  setFilter: <K extends keyof TaskFilterState>(key: K, value: TaskFilterState[K]) => void;
  setSortBy: (sort: SortOption) => void;
  clearFilters: () => void;
}

export interface ToastActions {
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
}

export interface ConflictActions {
  setConflict: (conflict: ConflictInfo | null) => void;
  resolveConflict: (resolution: 'keep-mine' | 'accept-theirs') => void;
}

export interface HistoryActions {
  pushHistory: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
  undo: () => Promise<void>;
  redo: () => Promise<void>;
  clearHistory: () => void;
}

export type TaskStore = TaskSlice &
  SelectionSlice &
  FilterSlice &
  ToastSlice &
  ConflictSlice &
  HistorySlice &
  TaskActions &
  SelectionActions &
  FilterActions &
  ToastActions &
  ConflictActions &
  HistoryActions;