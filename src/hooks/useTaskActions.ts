import { useTaskStore } from '../store/taskStore';

/**
 * Exposes stable task-store action selectors for UI orchestration.
 *
 * Why: grouping action selectors in one hook keeps view components concise and
 * avoids repeatedly wiring store access in every modal/toolbar component.
 */
export function useTaskActions() {
  const createTask = useTaskStore((s) => s.createTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const moveTaskStatus = useTaskStore((s) => s.moveTaskStatus);
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const selectTask = useTaskStore((s) => s.selectTask);

  return {
    createTask,
    updateTask,
    deleteTask,
    moveTaskStatus,
    selectTask,
    fetchTasks,
  };
}
