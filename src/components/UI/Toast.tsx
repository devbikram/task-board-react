import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';
import { useTaskStore } from '../../store/taskStore';
import type { Toast as ToastType } from '../../types';
import {
  TOAST_CONTAINER_CLASS,
  TOAST_CONTENT_ROW_CLASS,
  TOAST_DISMISS_ARIA_LABEL,
  TOAST_DISMISS_BUTTON_CLASS,
  TOAST_DISMISS_DELAY_MS,
  TOAST_ITEM_CLASS,
  TOAST_ITEM_HIDDEN_CLASS,
  TOAST_ITEM_VISIBLE_CLASS,
  TOAST_TYPE_LABELS,
} from '../../constants';

/** Maps toast variant to its status icon. */
const Icons = {
  success: CheckCircleIcon,
  error: XCircleIcon,
  info: InformationCircleIcon,
  warning: ExclamationTriangleIcon,
} as const;

type ToastVariant = ToastType['type'];

interface ToastStyle {
  icon: string;
  border: string;
  label: string;
}

/** Variant-specific visual style + accessibility label. */
const TOAST_STYLES: Record<ToastVariant, ToastStyle> = {
  success: {
    icon: 'text-green-500',
    border: 'border-t-2 border-green-500',
    label: TOAST_TYPE_LABELS.success,
  },
  error: {
    icon: 'text-red-500',
    border: 'border-t-2 border-red-500',
    label: TOAST_TYPE_LABELS.error,
  },
  info: {
    icon: 'text-blue-500',
    border: 'border-t-2 border-blue-500',
    label: TOAST_TYPE_LABELS.info,
  },
  warning: {
    icon: 'text-amber-500',
    border: 'border-t-2 border-amber-500',
    label: TOAST_TYPE_LABELS.warning,
  },
};

interface ToastItemProps {
  toast: ToastType;
  onDismiss: (id: string) => void;
}

/** Builds the row class including variant accent and entry/exit animation state. */
const buildToastRowClass = (borderClass: string, visible: boolean): string =>
  `${TOAST_ITEM_CLASS} ${borderClass} ${visible ? TOAST_ITEM_VISIBLE_CLASS : TOAST_ITEM_HIDDEN_CLASS}`;

/** Clears a pending dismiss timer if it exists. */
const clearDismissTimer = (timerRef: React.MutableRefObject<ReturnType<typeof setTimeout> | null>) => {
  if (timerRef.current !== null) {
    clearTimeout(timerRef.current);
    timerRef.current = null;
  }
};

/** Individual toast item with mount animation and delayed dismissal. */
const ToastItem: React.FC<ToastItemProps> = React.memo(({
  toast,
  onDismiss,
}) => {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const styles = TOAST_STYLES[toast.type];
  const StatusIcon = Icons[toast.type];

  /** Triggers enter animation on the next frame after mount. */
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  /** Starts exit animation and removes the toast after animation delay. */
  const handleDismiss = useCallback(() => {
    setVisible(false);
    clearDismissTimer(timerRef);
    timerRef.current = setTimeout(() => {
      onDismiss(toast.id);
      timerRef.current = null;
    }, TOAST_DISMISS_DELAY_MS);
  }, [onDismiss, toast.id]);

  /** Prevents timer leaks if the component unmounts before timeout fires. */
  useEffect(() => {
    return () => clearDismissTimer(timerRef);
  }, []);

  return (
    <div
      className={buildToastRowClass(styles.border, visible)}
      role="alert"
      aria-label={styles.label}
    >
      <div className={TOAST_CONTENT_ROW_CLASS}>
        <span className={`mt-0.5 flex-shrink-0 ${styles.icon}`}>
          <StatusIcon className="h-5 w-5" aria-hidden="true" />
        </span>

        <p className="flex-1 min-w-0 text-sm leading-snug text-gray-700 dark:text-gray-300">
          {toast.message}
        </p>

        <button
          onClick={handleDismiss}
          className={TOAST_DISMISS_BUTTON_CLASS}
          aria-label={TOAST_DISMISS_ARIA_LABEL}
        >
          <XMarkIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
});

ToastItem.displayName = 'ToastItem';

/** Renders the toast stack pinned to the bottom-right of the viewport. */
export const ToastContainer: React.FC = () => {
  const toasts = useTaskStore((s) => s.toasts);
  const removeToast = useTaskStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <div className={TOAST_CONTAINER_CLASS}>
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </div>
  );
};
