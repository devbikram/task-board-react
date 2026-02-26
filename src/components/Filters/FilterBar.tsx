import React from 'react';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useFilterBarState } from '../../hooks/useFilterBarState';
import { t } from '../../i18n/t';
import {
  FILTER_BAR_ACTIVE_COUNT_BADGE_CLASS,
  FILTER_BAR_ACTIVE_COLUMN_KEY,
  FILTER_BAR_ASSIGNEE_ALL_VALUE,
  FILTER_BAR_CLEAR_ALL_BUTTON_CLASS,
  FILTER_BAR_CLEAR_ALL_PLURAL_SUFFIX,
  FILTER_BAR_CLEAR_SEARCH_BUTTON_CLASS,
  FILTER_BAR_CONTAINER_CLASS,
  FILTER_BAR_I18N_KEYS,
  FILTER_BAR_PRIORITY_ALL_VALUE,
  FILTER_BAR_PRIORITY_I18N_KEYS,
  FILTER_BAR_PRIORITY_OPTIONS,
  FILTER_BAR_SEARCH_ICON_CLASS,
  FILTER_BAR_SEARCH_INPUT_CLASS,
  FILTER_BAR_SEARCH_WRAPPER_CLASS,
  FILTER_BAR_SELECT_CLASS,
  FILTER_BAR_SMALL_ICON_CLASS,
  FILTER_BAR_SUMMARY_BREAKDOWN_CLASS,
  FILTER_BAR_SUMMARY_CLASS,
} from '../../constants';

export const FilterBar: React.FC = React.memo(() => {
  const {
    total,
    byColumn,
    assignees,
    filterPriority,
    filterAssignee,
    localSearch,
    activeCount,
    handleSearchChange,
    handleClearSearch,
    handlePriorityChange,
    handleAssigneeChange,
    handleClearAll,
  } = useFilterBarState();

  return (
    <div className={FILTER_BAR_CONTAINER_CLASS} role="search" aria-label={t(FILTER_BAR_I18N_KEYS.roleLabel)}>
      <div className={FILTER_BAR_SEARCH_WRAPPER_CLASS}>
        <MagnifyingGlassIcon className={FILTER_BAR_SEARCH_ICON_CLASS} aria-hidden="true" />
        <input
          type="text"
          value={localSearch}
          onChange={handleSearchChange}
          placeholder={t(FILTER_BAR_I18N_KEYS.searchPlaceholder)}
          className={FILTER_BAR_SEARCH_INPUT_CLASS}
          aria-label={t(FILTER_BAR_I18N_KEYS.searchAriaLabel)}
        />
        {localSearch && (
          <button
            type="button"
            onClick={handleClearSearch}
            className={FILTER_BAR_CLEAR_SEARCH_BUTTON_CLASS}
            aria-label={t(FILTER_BAR_I18N_KEYS.searchClear)}
          >
            <XMarkIcon className={FILTER_BAR_SMALL_ICON_CLASS} aria-hidden="true" />
          </button>
        )}
      </div>

      <select
        value={filterPriority}
        onChange={handlePriorityChange}
        className={FILTER_BAR_SELECT_CLASS}
        aria-label={t(FILTER_BAR_I18N_KEYS.priorityAriaLabel)}
      >
        <option value={FILTER_BAR_PRIORITY_ALL_VALUE}>{t(FILTER_BAR_I18N_KEYS.priorityAll)}</option>
        {FILTER_BAR_PRIORITY_OPTIONS.map((priority) => (
          <option key={priority} value={priority}>{t(FILTER_BAR_PRIORITY_I18N_KEYS[priority])}</option>
        ))}
      </select>

      <select
        value={filterAssignee}
        onChange={handleAssigneeChange}
        className={FILTER_BAR_SELECT_CLASS}
        aria-label={t(FILTER_BAR_I18N_KEYS.assigneeAriaLabel)}
      >
        <option value={FILTER_BAR_ASSIGNEE_ALL_VALUE}>{t(FILTER_BAR_I18N_KEYS.assigneeAll)}</option>
        {assignees.map((a) => (
          <option key={a} value={a}>
            {a}
          </option>
        ))}
      </select>

      {activeCount > 0 && (
        <button
          type="button"
          onClick={handleClearAll}
          className={FILTER_BAR_CLEAR_ALL_BUTTON_CLASS}
          aria-label={t(FILTER_BAR_I18N_KEYS.clearAllAriaLabel, {
            count: activeCount,
            suffix: activeCount > 1 ? FILTER_BAR_CLEAR_ALL_PLURAL_SUFFIX : '',
          })}
        >
          <XMarkIcon className={FILTER_BAR_SMALL_ICON_CLASS} aria-hidden="true" />
          {t(FILTER_BAR_I18N_KEYS.clearAllLabel)}
          <span className={FILTER_BAR_ACTIVE_COUNT_BADGE_CLASS}>
            {activeCount}
          </span>
        </button>
      )}

      <div className={FILTER_BAR_SUMMARY_CLASS} aria-live="polite" aria-atomic="true">
        <span>{t(FILTER_BAR_I18N_KEYS.summaryTasks, { count: total })}</span>
        <span className={FILTER_BAR_SUMMARY_BREAKDOWN_CLASS}>
          {t(FILTER_BAR_I18N_KEYS.summaryBreakdown, {
            todo: byColumn.todo,
            active: byColumn[FILTER_BAR_ACTIVE_COLUMN_KEY],
            done: byColumn.done,
          })}
        </span>
      </div>
    </div>
  );
});

FilterBar.displayName = 'FilterBar';
