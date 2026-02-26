import React from 'react';
import { MoonIcon, PlusIcon, SunIcon } from '@heroicons/react/24/outline';
import type { AppHeaderProps } from '../../types';
import {
  APP_HEADER_ACTIONS_CLASS,
  APP_HEADER_CONTAINER_CLASS,
  APP_HEADER_CREATE_BUTTON_CLASS,
  APP_HEADER_SUBTITLE_CLASS,
  APP_HEADER_THEME_TOGGLE_BUTTON_CLASS,
  APP_HEADER_TITLE_CLASS,
} from '../../constants';
import { UndoRedoToolbar } from './UndoRedoToolbar';
import { t } from '../../i18n/t';

/** Top application header with theme toggle, history actions, and create-task trigger. */
export const AppHeader: React.FC<AppHeaderProps> = ({
  isDark,
  onToggleDark,
  onCreateTask,
  onPrefetchCreateTask,
}) => {
  const darkModeAriaLabel = isDark
    ? t('app.darkMode.switchToLight')
    : t('app.darkMode.switchToDark');

  return (
    <header className={APP_HEADER_CONTAINER_CLASS}>
      <div>
        <h1 className={APP_HEADER_TITLE_CLASS}>{t('app.header.title')}</h1>
        <p className={APP_HEADER_SUBTITLE_CLASS}>{t('app.header.subtitle')}</p>
      </div>
      <div className={APP_HEADER_ACTIONS_CLASS}>
        {/* Theme toggle keeps icon + label in sync with current mode. */}
        <button
          onClick={onToggleDark}
          aria-label={darkModeAriaLabel}
          className={APP_HEADER_THEME_TOGGLE_BUTTON_CLASS}
        >
          {isDark ? (
            <SunIcon className="h-5 w-5" aria-hidden="true" />
          ) : (
            <MoonIcon className="h-5 w-5" aria-hidden="true" />
          )}
        </button>

        <UndoRedoToolbar />

        {/* Prefetch handlers reduce perceived latency before opening task modal. */}
        <button
          onClick={onCreateTask}
          onMouseEnter={onPrefetchCreateTask}
          onFocus={onPrefetchCreateTask}
          onTouchStart={onPrefetchCreateTask}
          className={APP_HEADER_CREATE_BUTTON_CLASS}
        >
          <PlusIcon className="h-4 w-4" aria-hidden="true" />
          {t('app.header.newTask')}
        </button>
      </div>
    </header>
  );
};
