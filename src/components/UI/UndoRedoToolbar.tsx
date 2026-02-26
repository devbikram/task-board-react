import React, { useMemo } from 'react';
import { ArrowUturnLeftIcon, ArrowUturnRightIcon } from '@heroicons/react/24/outline';
import type { UndoRedoShortcutLabels } from '../../types';
import { useTaskStore } from '../../store/taskStore';
import {
  NOTHING_TO_REDO_LABEL,
  NOTHING_TO_UNDO_LABEL,
  PLATFORM_MAC_PATTERN,
  REDO_LABEL_PREFIX,
  REDO_SHORTCUT_MAC,
  REDO_SHORTCUT_OTHER,
  UNDO_LABEL_PREFIX,
  UNDO_REDO_BUTTON_BASE_CLASS,
  UNDO_REDO_BUTTON_DISABLED_CLASS,
  UNDO_REDO_BUTTON_ENABLED_CLASS,
  UNDO_REDO_TOOLBAR_ARIA_LABEL,
  UNDO_REDO_TOOLBAR_CLASS,
  UNDO_SHORTCUT_MAC,
  UNDO_SHORTCUT_OTHER,
} from '../../constants';
import {
  selectCanUndo,
  selectCanRedo,
  selectUndoLabel,
  selectRedoLabel,
} from '../../store/taskStore';

/**
 * Computes platform-aware keyboard shortcuts once at module load.
 * Falls back to non-macOS shortcuts when `navigator` is unavailable.
 */
const SHORTCUTS: UndoRedoShortcutLabels =
  typeof navigator !== 'undefined' && PLATFORM_MAC_PATTERN.test(navigator.userAgent)
    ? { undo: UNDO_SHORTCUT_MAC, redo: REDO_SHORTCUT_MAC }
    : { undo: UNDO_SHORTCUT_OTHER, redo: REDO_SHORTCUT_OTHER };

/** Builds a tooltip/aria label for undo and redo controls. */
const buildButtonLabel = (
  prefix: string,
  historyLabel: string | null,
  emptyLabel: string,
  shortcut: string,
): string => {
  const actionLabel = historyLabel ? `${prefix}: ${historyLabel}` : emptyLabel;
  return `${actionLabel} (${shortcut})`;
};

/** Builds button classes from enabled/disabled state using centralized style tokens. */
const buildButtonClass = (enabled: boolean): string =>
  `${UNDO_REDO_BUTTON_BASE_CLASS} ${
    enabled ? UNDO_REDO_BUTTON_ENABLED_CLASS : UNDO_REDO_BUTTON_DISABLED_CLASS
  }`;

/** Renders toolbar actions for history navigation with accessible labels. */
export const UndoRedoToolbar: React.FC = React.memo(function UndoRedoToolbar() {
  const canUndo = useTaskStore(selectCanUndo);
  const canRedo = useTaskStore(selectCanRedo);
  const undoLabel = useTaskStore(selectUndoLabel);
  const redoLabel = useTaskStore(selectRedoLabel);
  const undo = useTaskStore((s) => s.undo);
  const redo = useTaskStore((s) => s.redo);

  const undoTitle = useMemo(
    () => buildButtonLabel(UNDO_LABEL_PREFIX, undoLabel, NOTHING_TO_UNDO_LABEL, SHORTCUTS.undo),
    [undoLabel],
  );

  const redoTitle = useMemo(
    () => buildButtonLabel(REDO_LABEL_PREFIX, redoLabel, NOTHING_TO_REDO_LABEL, SHORTCUTS.redo),
    [redoLabel],
  );

  const undoButtonClass = buildButtonClass(canUndo);
  const redoButtonClass = buildButtonClass(canRedo);

  return (
    <div className={UNDO_REDO_TOOLBAR_CLASS} role="toolbar" aria-label={UNDO_REDO_TOOLBAR_ARIA_LABEL}>
      <button
        onClick={undo}
        disabled={!canUndo}
        title={undoTitle}
        aria-label={undoTitle}
        className={undoButtonClass}
      >
        <ArrowUturnLeftIcon className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        onClick={redo}
        disabled={!canRedo}
        title={redoTitle}
        aria-label={redoTitle}
        className={redoButtonClass}
      >
        <ArrowUturnRightIcon className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
});

UndoRedoToolbar.displayName = 'UndoRedoToolbar';
