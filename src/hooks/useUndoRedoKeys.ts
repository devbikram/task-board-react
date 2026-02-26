import { useEffect, useCallback } from 'react';
import { UNDO_REDO_SHORTCUT_KEY, UNDO_REDO_TEXT_INPUT_TAGS } from '../constants';
import { useTaskStore } from '../store/taskStore';

const TEXT_INPUT_TAGS: ReadonlySet<string> = new Set(UNDO_REDO_TEXT_INPUT_TAGS);

/**
 * Binds global Cmd/Ctrl+Z keyboard shortcuts to undo/redo actions.
 *
 * Why: handling shortcuts at the window level keeps command behavior consistent
 * across views while still excluding focused text inputs to preserve native editing.
 */
export function useUndoRedoKeys(): void {
  const undo = useTaskStore((s) => s.undo);
  const redo = useTaskStore((s) => s.redo);

  const handler = useCallback(
    (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== UNDO_REDO_SHORTCUT_KEY) return;

      const tag = (e.target as HTMLElement)?.tagName;
      if (tag && TEXT_INPUT_TAGS.has(tag)) return;

      if ((e.target as HTMLElement)?.isContentEditable) return;

      e.preventDefault();

      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }
    },
    [undo, redo],
  );

  useEffect(() => {
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler]);
}
