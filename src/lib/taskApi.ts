import { v4 as uuidv4 } from 'uuid';
import type {
  Task,
  CreateTaskInput,
  TaskUpdatePayload,
  TaskStatus,
  ApiResult,
  TaskApiConfig,
} from '../types';
import {
  TASK_API_DEFAULT_DELAY_MS,
  TASK_API_DEFAULT_FAILURE_RATE,
  TASK_API_MESSAGES,
} from '../constants';
import { getDefaultTasks } from '../services/seedData';

const DEFAULT_CONFIG: TaskApiConfig = {
  delayMs: TASK_API_DEFAULT_DELAY_MS,
  failureRate: TASK_API_DEFAULT_FAILURE_RATE,
};

function cloneTask(task: Task): Task {
  return { ...task, tags: [...task.tags] };
}

function cloneTasks(tasks: readonly Task[]): Task[] {
  return tasks.map(cloneTask);
}

export class TaskApi {
  private tasks: Task[];
  private readonly config: Readonly<TaskApiConfig>;

  constructor(config: Partial<TaskApiConfig> = {}, initialTasks?: Task[]) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.tasks = cloneTasks(initialTasks ?? getDefaultTasks());
  }

  private wait(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, this.config.delayMs));
  }

  private shouldFail(): boolean {
    return Math.random() < this.config.failureRate;
  }

  /** Wraps request delay, failure simulation, and shared error handling. */
  private async request<T>(
    fn: () => T,
    errorMsg: string,
  ): Promise<ApiResult<T>> {
    await this.wait();
    if (this.shouldFail()) return { success: false, error: errorMsg };
    try {
      return { success: true, data: fn() };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : errorMsg,
      };
    }
  }

  async fetchTasks(): Promise<ApiResult<Task[]>> {
    return this.request(() => cloneTasks(this.tasks), TASK_API_MESSAGES.fetchFailed);
  }

  async createTask(input: CreateTaskInput): Promise<ApiResult<Task>> {
    return this.request(() => {
      const now = Date.now();
      const task: Task = {
        ...input,
        id: uuidv4(),
        createdAt: now,
        updatedAt: now,
      };
      this.tasks = [...this.tasks, cloneTask(task)];
      return cloneTask(task);
    }, TASK_API_MESSAGES.createFailed);
  }

  async updateTask(input: TaskUpdatePayload): Promise<ApiResult<Task>> {
    return this.request(() => {
      const idx = this.tasks.findIndex((t) => t.id === input.id);
      if (idx === -1) throw new Error(TASK_API_MESSAGES.taskNotFound);

      const updated: Task = {
        ...this.tasks[idx],
        ...input,
        updatedAt: Date.now(),
      };
      this.tasks = this.tasks.map((task) => (task.id === input.id ? cloneTask(updated) : task));
      return cloneTask(updated);
    }, TASK_API_MESSAGES.updateFailed);
  }

  async deleteTask(id: string): Promise<ApiResult<{ id: string }>> {
    return this.request(() => {
      if (!this.tasks.some((task) => task.id === id)) {
        throw new Error(TASK_API_MESSAGES.taskNotFound);
      }
      this.tasks = this.tasks.filter((t) => t.id !== id);
      return { id };
    }, TASK_API_MESSAGES.deleteFailed);
  }

  async moveTask(id: string, newStatus: TaskStatus): Promise<ApiResult<Task>> {
    return this.updateTask({ id, status: newStatus });
  }

  /** Replaces in-memory tasks, primarily for tests. */
  resetStore(initial?: Task[]): void {
    this.tasks = cloneTasks(initial ?? getDefaultTasks());
  }
}

const taskApi = new TaskApi();

export default taskApi;
