import React, { useEffect, useId, useRef, useCallback } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { createPortal } from 'react-dom';
import type { ModalProps } from '../../types';
import {
  MODAL_AUTO_FOCUS_SELECTOR,
  MODAL_BODY_CLASS,
  MODAL_CLOSE_ARIA_LABEL,
  MODAL_CLOSE_BUTTON_CLASS,
  MODAL_DIALOG_CLASS,
  MODAL_FOCUSABLE_SELECTOR,
  MODAL_HEADER_CLASS,
  MODAL_PANEL_CLASS,
  MODAL_TITLE_CLASS,
} from '../../constants';

/** Accessible modal with escape close, focus trap, and focus restoration. */
export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const titleId = useId();
  const overlayRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  /** Closes only when clicking the backdrop itself, not inner content. */
  const handleBackdropClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (e.target === e.currentTarget) onClose();
    },
    [onClose],
  );

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();

      if (e.key === 'Tab' && overlayRef.current) {
        const focusable = overlayRef.current.querySelectorAll<HTMLElement>(
          MODAL_FOCUSABLE_SELECTOR,
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [onClose],
  );

  useEffect(() => {
    if (!isOpen) return;

    // Save currently focused element to restore focus after close.
    previousFocus.current = document.activeElement as HTMLElement;
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    // Prefer first form control for immediate keyboard entry.
    requestAnimationFrame(() => {
      const firstInput = overlayRef.current?.querySelector<HTMLElement>(MODAL_AUTO_FOCUS_SELECTOR);
      firstInput?.focus();
    });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      previousFocus.current?.focus();
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className={MODAL_DIALOG_CLASS}
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className={MODAL_PANEL_CLASS}>
        <div className={MODAL_HEADER_CLASS}>
          <h2 id={titleId} className={MODAL_TITLE_CLASS}>{title}</h2>
          <button
            onClick={onClose}
            className={MODAL_CLOSE_BUTTON_CLASS}
            aria-label={MODAL_CLOSE_ARIA_LABEL}
          >
            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className={MODAL_BODY_CLASS}>{children}</div>
      </div>
    </div>,
    document.body,
  );
};
