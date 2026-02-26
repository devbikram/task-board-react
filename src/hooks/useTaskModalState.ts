import { useState, useCallback, useMemo } from 'react';
import type { Task, CreateTaskInput, TaskUpdatePayload } from '../types';
import { useTaskActions } from './useTaskActions';
import { useTaskStore } from '../store/taskStore';

interface UseTaskModalStateParams {
  task?: Task | null;
  onClose: () => void;
}

/**
 * Encapsulates modal workflow state for create/edit task operations.
 *
 * Why: TaskModal should remain a lightweight shell while this hook owns
 * persistence flow, draft tracking, and conflict-state lifecycle.
 */
export function useTaskModalState({ task, onClose }: UseTaskModalStateParams) {
  const { createTask, updateTask, deleteTask } = useTaskActions();
  const setConflict = useTaskStore((state) => state.setConflict);

  const isEdit = !!task;
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localDraft, setLocalDraft] = useState<Task | null>(null);

  /** Tracks latest draft to compare against external conflict updates. */
  const handleDraftChange = useCallback(
    (data: CreateTaskInput) => {
      if (!task) return;
      setLocalDraft({
        ...task,
        ...data,
        updatedAt: task.updatedAt,
      });
    },
    [task],
  );

  /**
   * Clears modal-local transient state before dismissing the shell.
   *
   * Why: ensures stale conflict/draft state does not leak into the next open.
   */
  const handleClose = useCallback(() => {
    setConflict(null);
    setLocalDraft(null);
    onClose();
  }, [setConflict, onClose]);

  /** Resolves create-vs-update behavior behind one submit path. */
  const submitTask = useCallback(
    (data: CreateTaskInput) => {
      if (isEdit && task) {
        const payload: TaskUpdatePayload = { id: task.id, ...data };
        return updateTask(payload);
      }
      return createTask(data);
    },
    [isEdit, task, updateTask, createTask],
  );

  /**
   * Persists the current form draft and closes only after success.
   *
   * Why: closing early on failure hides the error surface from users.
   */
  const handleSubmit = useCallback(
    async (data: CreateTaskInput) => {
      if (isSubmitting) return;

      setIsSubmitting(true);
      try {
        const ok = await submitTask(data);
        if (!ok) return;

        setConflict(null);
        handleClose();
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, submitTask, setConflict, handleClose],
  );

  /**
   * Closes first and then deletes.
   *
   * Why: avoids transient UI state where the modal briefly re-renders in create mode.
   */
  const handleDelete = useCallback(async () => {
    if (!task || isSubmitting) return;

    handleClose();
    await deleteTask(task.id);
  }, [task, isSubmitting, handleClose, deleteTask]);

  const effectiveDraft = useMemo(() => localDraft ?? task ?? null, [localDraft, task]);

  return {
    isEdit,
    isSubmitting,
    effectiveDraft,
    handleDraftChange,
    handleClose,
    handleSubmit,
    handleDelete,
  };
}
