import React from 'react';

let taskModalImportPromise: Promise<typeof import('../TaskForm/TaskModal')> | null = null;

const importTaskModal = () => {
  if (!taskModalImportPromise) {
    taskModalImportPromise = import('../TaskForm/TaskModal');
  }
  return taskModalImportPromise;
};

export const loadTaskModal = () => importTaskModal().then((m) => ({ default: m.TaskModal }));

export const prefetchTaskModal = () => {
  void importTaskModal();
};

export const TaskModal = React.lazy(loadTaskModal);
