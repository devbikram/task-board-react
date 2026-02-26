import type { Task } from './index';
import type { CreateTaskInput } from './index';

export interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null;
}

export interface TaskFormProps {
  task?: Task | null;
  onSubmit: (data: CreateTaskInput) => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
  onCancel: () => void;
  isSubmitting?: boolean;
  onDraftChange?: (data: CreateTaskInput) => void;
}

export interface ConflictBannerProps {
  localDraft: Task;
}
