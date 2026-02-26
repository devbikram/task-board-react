import { Component, type ErrorInfo } from 'react';
import {
  ArrowPathIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import type { ErrorBoundaryProps } from '../../types';
import {
  ERROR_BOUNDARY_COLUMN_FAILURE_SUFFIX,
  ERROR_BOUNDARY_COLUMN_FALLBACK_MESSAGE,
  ERROR_BOUNDARY_COLUMN_RELOAD_LABEL,
  ERROR_BOUNDARY_COLUMN_RETRY_BUTTON_CLASS,
  ERROR_BOUNDARY_FALLBACK_MESSAGE,
  ERROR_BOUNDARY_HEADING,
  ERROR_BOUNDARY_LOG_PREFIX,
  ERROR_BOUNDARY_MODAL_CLOSE_LABEL,
  ERROR_BOUNDARY_MODAL_CLOSE_BUTTON_CLASS,
  ERROR_BOUNDARY_MODAL_FALLBACK_MESSAGE,
  ERROR_BOUNDARY_RETRY_BUTTON_CLASS,
  ERROR_BOUNDARY_RETRY_LABEL,
} from '../../constants';

interface State {
  hasError: boolean;
  error: Error | null;
}

/** Boundary that captures render errors and exposes reset hooks. */
export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(ERROR_BOUNDARY_LOG_PREFIX, error, info.componentStack);
  }

  private handleReset = () => {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  };

  /** Returns either custom fallback or the default board-level fallback. */
  private renderFallback(error: Error) {
    if (this.props.fallback) {
      return this.props.fallback(error, this.handleReset);
    }

    return <BoardFallback error={error} onRetry={this.handleReset} />;
  }

  render() {
    if (this.state.hasError) {
      return this.renderFallback(this.state.error!);
    }

    return this.props.children;
  }
}

interface BoardFallbackProps {
  error: Error;
  onRetry: () => void;
}

/** Default full-board fallback UI. */
export function BoardFallback({ error, onRetry }: BoardFallbackProps) {
  return (
    <div
      role="alert"
      className="mx-auto mt-12 flex max-w-md flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 p-10 text-center shadow-sm dark:border-red-800 dark:bg-red-900/30"
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50">
        <ExclamationCircleIcon className="h-7 w-7 text-red-600" aria-hidden="true" />
      </div>

      <h2 className="mb-1 text-lg font-semibold text-red-800 dark:text-red-300">{ERROR_BOUNDARY_HEADING}</h2>
      <p className="mb-6 text-sm leading-relaxed text-red-600 dark:text-red-400">
        {error.message || ERROR_BOUNDARY_FALLBACK_MESSAGE}
      </p>

      <button
        onClick={onRetry}
        className={ERROR_BOUNDARY_RETRY_BUTTON_CLASS}
      >
        <ArrowPathIcon className="h-4 w-4" aria-hidden="true" />
        {ERROR_BOUNDARY_RETRY_LABEL}
      </button>
    </div>
  );
}

interface ColumnFallbackProps {
  title: string;
  onRetry: () => void;
}

/** Compact fallback scoped to a single board column. */
export function ColumnFallback({ title, onRetry }: ColumnFallbackProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-8 text-center dark:border-red-800/50 dark:bg-red-900/20"
    >
      <ExclamationTriangleIcon className="h-8 w-8 text-red-400 dark:text-red-500" aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold text-red-700 dark:text-red-400">“{title}” {ERROR_BOUNDARY_COLUMN_FAILURE_SUFFIX}</p>
        <p className="mt-0.5 text-xs text-red-500 dark:text-red-500">{ERROR_BOUNDARY_COLUMN_FALLBACK_MESSAGE}</p>
      </div>
      <button
        onClick={onRetry}
        className={ERROR_BOUNDARY_COLUMN_RETRY_BUTTON_CLASS}
      >
        <ArrowPathIcon className="h-3.5 w-3.5" aria-hidden="true" />
        {ERROR_BOUNDARY_COLUMN_RELOAD_LABEL}
      </button>
    </div>
  );
}

interface ModalFallbackProps {
  onClose: () => void;
}

/** Fallback rendered when content inside a modal crashes. */
export function ModalFallback({ onClose }: ModalFallbackProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-4 px-6 py-10 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/40">
        <ExclamationCircleIcon className="h-6 w-6 text-red-600 dark:text-red-400" aria-hidden="true" />
      </div>
      <div>
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{ERROR_BOUNDARY_HEADING}</p>
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{ERROR_BOUNDARY_MODAL_FALLBACK_MESSAGE}</p>
      </div>
      <button
        onClick={onClose}
        className={ERROR_BOUNDARY_MODAL_CLOSE_BUTTON_CLASS}
      >
        {ERROR_BOUNDARY_MODAL_CLOSE_LABEL}
      </button>
    </div>
  );
}
