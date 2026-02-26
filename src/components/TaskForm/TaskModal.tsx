import React from 'react';
import type { TaskModalProps } from '../../types';
import {
  TASK_MODAL_NEW_TASK_KEY,
  TASK_MODAL_TITLE_CREATE_KEY,
  TASK_MODAL_TITLE_EDIT_KEY,
} from '../../constants';
import { Modal } from '../UI/Modal';
import { TaskForm } from './TaskForm';
import { ConflictBanner } from './ConflictBanner';
import { useTaskModalState } from '../../hooks/useTaskModalState';
import { t } from '../../i18n/t';

/** Coordinates create/edit task workflows inside a modal shell. */
export const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, task }) => {
  const {
    isEdit,
    isSubmitting,
    effectiveDraft,
    handleDraftChange,
    handleClose,
    handleSubmit,
    handleDelete,
  } = useTaskModalState({ task, onClose });

  const modalTitle = isEdit ? t(TASK_MODAL_TITLE_EDIT_KEY) : t(TASK_MODAL_TITLE_CREATE_KEY);

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={modalTitle}
    >
      {isEdit && effectiveDraft && (
        <ConflictBanner localDraft={effectiveDraft} />
      )}
      <TaskForm
        key={task?.id ?? TASK_MODAL_NEW_TASK_KEY}
        task={task}
        onSubmit={handleSubmit}
        onDelete={isEdit ? handleDelete : undefined}
        onCancel={handleClose}
        isSubmitting={isSubmitting}
        onDraftChange={isEdit ? handleDraftChange : undefined}
      />
    </Modal>
  );
};
