import React from 'react';
import { ChevronRightIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import type { ConflictBannerProps, FieldDiff } from '../../types';
import {
  CONFLICT_BANNER_ACCEPT_THEIRS_LABEL,
  CONFLICT_BANNER_ACCEPT_BUTTON_CLASS,
  CONFLICT_BANNER_ACTIONS_CLASS,
  CONFLICT_BANNER_ARIA_LABEL,
  CONFLICT_BANNER_BASE_VALUE_CELL_CLASS,
  CONFLICT_BANNER_BODY_CLASS,
  CONFLICT_BANNER_CONTAINER_CLASS,
  CONFLICT_BANNER_CHANGED_FIELD_TITLE,
  CONFLICT_BANNER_COMPARE_DIFF_LABEL_PREFIX,
  CONFLICT_BANNER_DIFF_TABLE_ID,
  CONFLICT_BANNER_DIFF_FIELD_HEADER,
  CONFLICT_BANNER_DIFF_ORIGINAL_HEADER,
  CONFLICT_BANNER_DIFF_THEIRS_SUFFIX,
  CONFLICT_BANNER_DIFF_YOURS_HEADER,
  CONFLICT_BANNER_EDITED_THIS_TASK_LABEL,
  CONFLICT_BANNER_EMPTY_VALUE,
  CONFLICT_BANNER_HEAD_FIELD_CLASS,
  CONFLICT_BANNER_HEAD_ORIGINAL_CLASS,
  CONFLICT_BANNER_HEAD_THEIRS_CLASS,
  CONFLICT_BANNER_HEAD_YOURS_CLASS,
  CONFLICT_BANNER_HEADING,
  CONFLICT_BANNER_HEADER_CLASS,
  CONFLICT_BANNER_HIDE_DIFF_LABEL,
  CONFLICT_BANNER_ICON_CLASS,
  CONFLICT_BANNER_ICON_WRAP_CLASS,
  CONFLICT_BANNER_KEEP_BUTTON_CLASS,
  CONFLICT_BANNER_KEEP_MINE_LABEL,
  CONFLICT_BANNER_LABEL_CELL_CLASS,
  CONFLICT_BANNER_META_ACTOR_CLASS,
  CONFLICT_BANNER_META_CLASS,
  CONFLICT_BANNER_META_SEPARATOR,
  CONFLICT_BANNER_OVERLAP_CLASS,
  CONFLICT_BANNER_OVERLAP_MESSAGE,
  CONFLICT_BANNER_TABLE_BODY_CLASS,
  CONFLICT_BANNER_TABLE_CLASS,
  CONFLICT_BANNER_TABLE_HEAD_CLASS,
  CONFLICT_BANNER_TABLE_WRAP_CLASS,
  CONFLICT_BANNER_TITLE_CLASS,
  CONFLICT_BANNER_TOGGLE_BUTTON_CLASS,
  CONFLICT_BANNER_TOGGLE_ICON_BASE_CLASS,
  CONFLICT_BANNER_TOGGLE_ICON_OPEN_CLASS,
  CONFLICT_BANNER_VALUE_CELL_CHANGED_CLASS,
  CONFLICT_BANNER_VALUE_CELL_EXTERNAL_CHANGED_CLASS,
  CONFLICT_BANNER_WARN_MARK_CLASS,
  CONFLICT_BANNER_WARNING_SYMBOL,
  getConflictRowClass,
  getConflictValueClass,
} from '../../constants';
import { formatConflictTime, useConflictBannerState } from '../../hooks/useConflictBannerState';

/** Inline conflict resolution banner shown when external edits collide with local draft changes. */

/** One row in the diff table. */
const DiffRow: React.FC<{ diff: FieldDiff }> = ({ diff }) => {
  const bothChanged = diff.localChanged && diff.externalChanged;
  const conflicting =
    bothChanged && diff.localValue !== diff.externalValue;

  return (
    <tr className={getConflictRowClass(conflicting)}>
      <td className={CONFLICT_BANNER_LABEL_CELL_CLASS}>
        {diff.label}
        {conflicting && (
          <span className={CONFLICT_BANNER_WARN_MARK_CLASS} title={CONFLICT_BANNER_CHANGED_FIELD_TITLE}>
            {CONFLICT_BANNER_WARNING_SYMBOL}
          </span>
        )}
      </td>
      <td className={CONFLICT_BANNER_BASE_VALUE_CELL_CLASS}>
        {diff.baseValue || CONFLICT_BANNER_EMPTY_VALUE}
      </td>
      <td className={getConflictValueClass(diff.localChanged, CONFLICT_BANNER_VALUE_CELL_CHANGED_CLASS)}>
        {diff.localValue || CONFLICT_BANNER_EMPTY_VALUE}
      </td>
      <td className={getConflictValueClass(diff.externalChanged, CONFLICT_BANNER_VALUE_CELL_EXTERNAL_CHANGED_CLASS)}>
        {diff.externalValue || CONFLICT_BANNER_EMPTY_VALUE}
      </td>
    </tr>
  );
};

export const ConflictBanner: React.FC<ConflictBannerProps> = ({ localDraft }) => {
  const {
    conflict,
    showDiff,
    diffs,
    overlapping,
    actorFirstName,
    toggleDiff,
    keepMine,
    acceptTheirs,
  } = useConflictBannerState({ localDraft });

  if (!conflict) return null;

  return (
    <div
      role="alert"
      aria-label={CONFLICT_BANNER_ARIA_LABEL}
      className={CONFLICT_BANNER_CONTAINER_CLASS}
    >
      <div className={CONFLICT_BANNER_HEADER_CLASS}>
        <div className={CONFLICT_BANNER_ICON_WRAP_CLASS}>
          <ExclamationTriangleIcon className={CONFLICT_BANNER_ICON_CLASS} aria-hidden="true" />
        </div>

        <div className={CONFLICT_BANNER_BODY_CLASS}>
          <p className={CONFLICT_BANNER_TITLE_CLASS}>
            {CONFLICT_BANNER_HEADING}
          </p>
          <p className={CONFLICT_BANNER_META_CLASS}>
            <span className={CONFLICT_BANNER_META_ACTOR_CLASS}>{conflict.actor}</span>{' '}
            {CONFLICT_BANNER_EDITED_THIS_TASK_LABEL} {formatConflictTime(conflict.detectedAt)}
            {CONFLICT_BANNER_META_SEPARATOR}
            {conflict.description}
          </p>
          {overlapping && (
            <p className={CONFLICT_BANNER_OVERLAP_CLASS}>
              {CONFLICT_BANNER_OVERLAP_MESSAGE.replace('{actor}', conflict.actor)}
            </p>
          )}
        </div>
      </div>

      <div className={CONFLICT_BANNER_ACTIONS_CLASS}>
        <button
          type="button"
          onClick={keepMine}
          className={CONFLICT_BANNER_KEEP_BUTTON_CLASS}
        >
          {CONFLICT_BANNER_KEEP_MINE_LABEL}
        </button>
        <button
          type="button"
          onClick={acceptTheirs}
          className={CONFLICT_BANNER_ACCEPT_BUTTON_CLASS}
        >
          {CONFLICT_BANNER_ACCEPT_THEIRS_LABEL}
        </button>
        {diffs.length > 0 && (
          <button
            type="button"
            onClick={toggleDiff}
            className={CONFLICT_BANNER_TOGGLE_BUTTON_CLASS}
            aria-expanded={showDiff}
            aria-controls={CONFLICT_BANNER_DIFF_TABLE_ID}
          >
            <ChevronRightIcon
              className={`${CONFLICT_BANNER_TOGGLE_ICON_BASE_CLASS} ${showDiff ? CONFLICT_BANNER_TOGGLE_ICON_OPEN_CLASS : ''}`}
              aria-hidden="true"
            />
            {showDiff
              ? CONFLICT_BANNER_HIDE_DIFF_LABEL
              : `${CONFLICT_BANNER_COMPARE_DIFF_LABEL_PREFIX} (${diffs.length})`}
          </button>
        )}
      </div>

      {showDiff && diffs.length > 0 && (
        <div
          id={CONFLICT_BANNER_DIFF_TABLE_ID}
          className={CONFLICT_BANNER_TABLE_WRAP_CLASS}
        >
          <table className={CONFLICT_BANNER_TABLE_CLASS}>
            <thead className={CONFLICT_BANNER_TABLE_HEAD_CLASS}>
              <tr>
                <th className={CONFLICT_BANNER_HEAD_FIELD_CLASS}>{CONFLICT_BANNER_DIFF_FIELD_HEADER}</th>
                <th className={CONFLICT_BANNER_HEAD_ORIGINAL_CLASS}>{CONFLICT_BANNER_DIFF_ORIGINAL_HEADER}</th>
                <th className={CONFLICT_BANNER_HEAD_YOURS_CLASS}>
                  {CONFLICT_BANNER_DIFF_YOURS_HEADER}
                </th>
                <th className={CONFLICT_BANNER_HEAD_THEIRS_CLASS}>
                  {actorFirstName}{CONFLICT_BANNER_DIFF_THEIRS_SUFFIX}
                </th>
              </tr>
            </thead>
            <tbody className={CONFLICT_BANNER_TABLE_BODY_CLASS}>
              {diffs.map((d) => (
                <DiffRow key={d.field} diff={d} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
