import React, { useEffect, useState, useCallback, useMemo } from 'react';
import type { Task } from './types';
import { useTaskStore } from './store/taskStore';
import { Board } from './components/Board/Board';
import { TaskModal, prefetchTaskModal } from './components/App/lazyTaskModal';
import { ModalLoadingOverlay } from './components/App/ModalLoadingOverlay';
import { ModalErrorBoundaryFallback } from './components/App/ModalErrorBoundaryFallback';
import { FilterBar } from './components/Filters/FilterBar';
import { ToastContainer } from './components/UI/Toast';
import { ErrorBoundary, BoardFallback } from './components/UI/ErrorBoundary';
import { AppHeader } from './components/UI/AppHeader';
import { AppFooter } from './components/UI/AppFooter';
import { useRealtimeSimulation } from './hooks/useRealtimeSimulation';
import { useUndoRedoKeys } from './hooks/useUndoRedoKeys';
import { useDarkMode } from './hooks/useDarkMode';
import { t } from './i18n/t';

function App() {
  const fetchTasks = useTaskStore((s) => s.fetchTasks);
  const isLoading = useTaskStore((s) => s.isLoading);
  const error = useTaskStore((s) => s.error);
  const selectedTask = useTaskStore((s) => s.selectedTask);
  const selectTask = useTaskStore((s) => s.selectTask);

  const [modalOpen, setModalOpen] = useState(false);
  const boardError = useMemo(() => (error ? new Error(error) : null), [error]);

  useEffect(() => {
    void fetchTasks();
  }, [fetchTasks]);

  // Simulated external updates.
  useRealtimeSimulation();

  // Global undo/redo shortcuts.
  useUndoRedoKeys();

  // Dark mode state persisted in localStorage.
  const { isDark, toggle: toggleDark } = useDarkMode();

  const handleCreateTask = useCallback(() => {
    selectTask(null);
    setModalOpen(true);
  }, [selectTask]);

  const handleEditTask = useCallback((task: Task) => {
    selectTask(task);
    setModalOpen(true);
  }, [selectTask]);

  const handleCloseModal = useCallback(() => {
    setModalOpen(false);
    selectTask(null);
  }, [selectTask]);

  const handlePrefetchTaskModal = useCallback(() => {
    prefetchTaskModal();
  }, []);

  return (
    <div className="flex h-screen flex-col bg-gray-100 dark:bg-gray-900">

      <AppHeader
        isDark={isDark}
        onToggleDark={toggleDark}
        onCreateTask={handleCreateTask}
        onPrefetchCreateTask={handlePrefetchTaskModal}
      />

      <nav aria-label={t('app.nav.taskFilters')}>
        <FilterBar />
      </nav>

      <main id="board-main" className="flex-1 overflow-hidden" aria-busy={isLoading}>
        <ErrorBoundary onReset={fetchTasks}>
          {boardError && !isLoading && (
            <BoardFallback error={boardError} onRetry={fetchTasks} />
          )}
          {!boardError && <Board onEditTask={handleEditTask} />}
        </ErrorBoundary>
      </main>

      <AppFooter />

      {/* Modal load/render failures are isolated from the main app shell. */}
      <ErrorBoundary
        fallback={() => <ModalErrorBoundaryFallback onClose={handleCloseModal} />}
      >
        <React.Suspense fallback={<ModalLoadingOverlay />}>
          {modalOpen && (
            <TaskModal isOpen={modalOpen} onClose={handleCloseModal} task={selectedTask} />
          )}
        </React.Suspense>
      </ErrorBoundary>

      <ToastContainer />
    </div>
  );
}

export default App;
