import type { ReactNode } from 'react';
import type { TaskPriority } from './index';

export interface UndoRedoShortcutLabels {
  undo: string;
  redo: string;
}

export interface BadgeProps {
  priority: TaskPriority;
}

export interface EmptyStateProps {
  title: string;
  description?: string;
}

export interface AppHeaderProps {
  isDark: boolean;
  onToggleDark: () => void;
  onCreateTask: () => void;
  onPrefetchCreateTask: () => void;
}

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, reset: () => void) => ReactNode;
  onReset?: () => void;
}
