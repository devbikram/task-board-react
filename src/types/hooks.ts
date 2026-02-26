import type { Task, TaskStatus } from './index';

export type ColumnOrders = Record<TaskStatus, string[]>;

export interface UseDragAndDropOptions {
  tasks: Task[];
  onMoveTask: (taskId: string, newStatus: TaskStatus) => Promise<boolean>;
}

export interface TaskFieldChange {
  field: 'status' | 'priority' | 'title';
  oldValue: string;
  newValue: string;
}

export interface ExternalChangeEvent {
  id: string;
  taskId: string;
  actor: string;
  timestamp: number;
  changes: TaskFieldChange;
}

export type ApplyResult = 'applied' | 'conflict' | 'skipped';

export interface RealtimeSimulationOptions {
  minInterval?: number;
  maxInterval?: number;
  enabled?: boolean;
}

