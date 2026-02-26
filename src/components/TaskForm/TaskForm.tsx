import React from 'react';
import {
  ChevronDownIcon,
  ExclamationCircleIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import type { TaskFormProps } from '../../types';
import {
  ASSIGNEES,
  COLUMNS,
  getTaskFormInputClass,
  TASK_FORM_ACTIONS_GROUP_CLASS,
  TASK_FORM_ACTIONS_ROW_CLASS,
  TASK_FORM_AVAILABLE_TAGS_ARIA_LABEL,
  TASK_FORM_ASSIGNEE_LABEL,
  TASK_FORM_ASSIGNEE_PLACEHOLDER,
  TASK_FORM_CANCEL_BUTTON_CLASS,
  TASK_FORM_CANCEL_LABEL,
  TASK_FORM_CREATE_LABEL,
  TASK_FORM_DELETE_BUTTON_CLASS,
  TASK_FORM_DELETE_LABEL,
  TASK_FORM_DIVIDER_CLASS,
  TASK_FORM_DESCRIPTION_LABEL,
  TASK_FORM_DESCRIPTION_PLACEHOLDER,
  TASK_FORM_FIELDS,
  TASK_FORM_FIELD_ERROR_CLASS,
  TASK_FORM_FORM_CLASS,
  TASK_FORM_IDS,
  TASK_FORM_LABEL_CLASS,
  TASK_FORM_LOADING_SPINNER_CLASS,
  TASK_FORM_NO_MATCHING_TAGS,
  TASK_FORM_OPTIONAL_LABEL,
  TASK_FORM_OPTIONAL_TEXT_CLASS,
  TASK_FORM_PRIORITY_OPTIONS,
  TASK_FORM_PRIORITY_LABEL,
  TASK_FORM_REQUIRED_MARK_CLASS,
  TASK_FORM_REMOVE_TAG_PREFIX,
  TASK_FORM_SAVE_LABEL,
  TASK_FORM_SELECT_WRAPPER_CLASS,
  TASK_FORM_SELECT_CHEVRON_CLASS,
  TASK_FORM_STATUS_LABEL,
  TASK_FORM_SUBMIT_BUTTON_CLASS,
  TASK_FORM_SUBMIT_ERROR_CLASS,
  TASK_FORM_TAG_CHIP_CLASS,
  TASK_FORM_TAG_CHIP_REMOVE_BUTTON_CLASS,
  TASK_FORM_TAG_DROPDOWN_CLASS,
  TASK_FORM_TAG_INPUT_CLASS,
  TASK_FORM_TAG_NO_MATCH_CLASS,
  TASK_FORM_TAG_OPTION_BUTTON_CLASS,
  TASK_FORM_TAG_PLACEHOLDER_EMPTY,
  TASK_FORM_TAGS_LABEL,
  TASK_FORM_TITLE_LABEL,
  TASK_FORM_TITLE_PLACEHOLDER,
  TASK_FORM_TWO_COLUMN_GRID_CLASS,
} from '../../constants';
import { useTaskFormState } from '../../hooks/useTaskFormState';

const FieldError: React.FC<{ id: string; msg?: string }> = ({ id, msg }) =>
  msg ? (
    <p id={id} role="alert" className={TASK_FORM_FIELD_ERROR_CLASS}>
      <ExclamationCircleIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {msg}
    </p>
  ) : null;

const SelectChevron: React.FC = () => (
  <ChevronDownIcon className={TASK_FORM_SELECT_CHEVRON_CLASS} aria-hidden="true" />
);

const Label: React.FC<{ htmlFor: string; required?: boolean; children: React.ReactNode }> = ({
  htmlFor, required, children,
}) => (
  <label htmlFor={htmlFor} className={TASK_FORM_LABEL_CLASS}>
    {children}
    {required && <span className={TASK_FORM_REQUIRED_MARK_CLASS} aria-hidden="true">*</span>}
  </label>
);

export const TaskForm: React.FC<TaskFormProps> = React.memo(
  ({ task, onSubmit, onDelete, onCancel, isSubmitting = false, onDraftChange }) => {
    const isEdit = !!task;
    const {
      titleRef,
      form,
      submitError,
      tagInput,
      tagDropdownOpen,
      tagInputRef,
      tagDropdownRef,
      filteredTags,
      selectedPriorityColor,
      tagContainerClass,
      handleSubmit,
      handleBlur,
      handleTitleChange,
      handleDescriptionChange,
      handleAssigneeChange,
      handleStatusChange,
      handlePriorityChange,
      addTag,
      removeTag,
      handleTagInputKeyDown,
      handleTagInputChange,
      handleTagInputFocus,
      focusTagInput,
      fieldError,
    } = useTaskFormState({ task, onSubmit, onDraftChange });

    return (
      <form onSubmit={handleSubmit} className={TASK_FORM_FORM_CLASS} noValidate>
        <div>
          <Label htmlFor={TASK_FORM_IDS.TITLE_INPUT} required>{TASK_FORM_TITLE_LABEL}</Label>
          <input
            ref={titleRef}
            id={TASK_FORM_IDS.TITLE_INPUT}
            type="text"
            value={form.title}
            onChange={handleTitleChange}
            onBlur={handleBlur(TASK_FORM_FIELDS.TITLE)}
            className={getTaskFormInputClass(!!fieldError(TASK_FORM_FIELDS.TITLE))}
            placeholder={TASK_FORM_TITLE_PLACEHOLDER}
            aria-invalid={!!fieldError(TASK_FORM_FIELDS.TITLE)}
            aria-describedby={fieldError(TASK_FORM_FIELDS.TITLE) ? TASK_FORM_IDS.TITLE_ERROR : undefined}
            autoComplete="off"
          />
          <FieldError id={TASK_FORM_IDS.TITLE_ERROR} msg={fieldError(TASK_FORM_FIELDS.TITLE)} />
        </div>

        <div>
          <Label htmlFor={TASK_FORM_IDS.DESCRIPTION_INPUT} required>{TASK_FORM_DESCRIPTION_LABEL}</Label>
          <textarea
            id={TASK_FORM_IDS.DESCRIPTION_INPUT}
            value={form.description}
            onChange={handleDescriptionChange}
            onBlur={handleBlur(TASK_FORM_FIELDS.DESCRIPTION)}
            rows={3}
            className={`${getTaskFormInputClass(!!fieldError(TASK_FORM_FIELDS.DESCRIPTION))} resize-none`}
            placeholder={TASK_FORM_DESCRIPTION_PLACEHOLDER}
            aria-invalid={!!fieldError(TASK_FORM_FIELDS.DESCRIPTION)}
            aria-describedby={fieldError(TASK_FORM_FIELDS.DESCRIPTION) ? TASK_FORM_IDS.DESCRIPTION_ERROR : undefined}
          />
          <FieldError id={TASK_FORM_IDS.DESCRIPTION_ERROR} msg={fieldError(TASK_FORM_FIELDS.DESCRIPTION)} />
        </div>

        <div>
          <Label htmlFor={TASK_FORM_IDS.ASSIGNEE_INPUT} required>{TASK_FORM_ASSIGNEE_LABEL}</Label>
          <div className={TASK_FORM_SELECT_WRAPPER_CLASS}>
            <select
              id={TASK_FORM_IDS.ASSIGNEE_INPUT}
              value={form.assignee}
              onChange={handleAssigneeChange}
              onBlur={handleBlur(TASK_FORM_FIELDS.ASSIGNEE)}
              className={`${getTaskFormInputClass(!!fieldError(TASK_FORM_FIELDS.ASSIGNEE))} appearance-none pr-10`}
              aria-invalid={!!fieldError(TASK_FORM_FIELDS.ASSIGNEE)}
              aria-describedby={fieldError(TASK_FORM_FIELDS.ASSIGNEE) ? TASK_FORM_IDS.ASSIGNEE_ERROR : undefined}
            >
              <option value="">{TASK_FORM_ASSIGNEE_PLACEHOLDER}</option>
              {ASSIGNEES.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <SelectChevron />
          </div>
          <FieldError id={TASK_FORM_IDS.ASSIGNEE_ERROR} msg={fieldError(TASK_FORM_FIELDS.ASSIGNEE)} />
        </div>

        <div className={TASK_FORM_DIVIDER_CLASS} />

        <p className={TASK_FORM_OPTIONAL_TEXT_CLASS}>
          {TASK_FORM_OPTIONAL_LABEL}
        </p>

        <div className={TASK_FORM_TWO_COLUMN_GRID_CLASS}>
          <div>
            <Label htmlFor={TASK_FORM_IDS.STATUS_INPUT}>{TASK_FORM_STATUS_LABEL}</Label>
            <div className={TASK_FORM_SELECT_WRAPPER_CLASS}>
              <select
                id={TASK_FORM_IDS.STATUS_INPUT}
                value={form.status}
                onChange={handleStatusChange}
                className={`${getTaskFormInputClass(false)} appearance-none pr-10`}
              >
                {COLUMNS.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>

          <div>
            <Label htmlFor={TASK_FORM_IDS.PRIORITY_INPUT}>{TASK_FORM_PRIORITY_LABEL}</Label>
            <div className={TASK_FORM_SELECT_WRAPPER_CLASS}>
              <select
                id={TASK_FORM_IDS.PRIORITY_INPUT}
                value={form.priority}
                onChange={handlePriorityChange}
                className={`${getTaskFormInputClass(false)} appearance-none pr-10 ${
                  selectedPriorityColor
                } font-medium`}
              >
                {TASK_FORM_PRIORITY_OPTIONS.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
              <SelectChevron />
            </div>
          </div>
        </div>

        <div>
          <Label htmlFor={TASK_FORM_IDS.TAG_INPUT}>{TASK_FORM_TAGS_LABEL}</Label>

          <div className={tagContainerClass} onClick={focusTagInput}>
            {form.tags.map((tag) => (
              <span
                key={tag}
                className={TASK_FORM_TAG_CHIP_CLASS}
              >
                {tag}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeTag(tag); }}
                  aria-label={`${TASK_FORM_REMOVE_TAG_PREFIX} ${tag}`}
                  className={TASK_FORM_TAG_CHIP_REMOVE_BUTTON_CLASS}
                >
                  <XMarkIcon className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
            <input
              ref={tagInputRef}
              id={TASK_FORM_IDS.TAG_INPUT}
              type="text"
              value={tagInput}
              onChange={handleTagInputChange}
              onFocus={handleTagInputFocus}
              onKeyDown={handleTagInputKeyDown}
              placeholder={form.tags.length === 0 ? TASK_FORM_TAG_PLACEHOLDER_EMPTY : ''}
              className={TASK_FORM_TAG_INPUT_CLASS}
              autoComplete="off"
              role="combobox"
              aria-expanded={tagDropdownOpen}
              aria-autocomplete="list"
              aria-controls={TASK_FORM_IDS.TAG_DROPDOWN}
            />
          </div>

          {tagDropdownOpen && filteredTags.length > 0 && (
            <div
              ref={tagDropdownRef}
              id={TASK_FORM_IDS.TAG_DROPDOWN}
              role="listbox"
              aria-label={TASK_FORM_AVAILABLE_TAGS_ARIA_LABEL}
              className={TASK_FORM_TAG_DROPDOWN_CLASS}
            >
              {filteredTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  role="option"
                  aria-selected="false"
                  onMouseDown={(e) => { e.preventDefault(); addTag(tag); }}
                  className={TASK_FORM_TAG_OPTION_BUTTON_CLASS}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {tagDropdownOpen && filteredTags.length === 0 && tagInput.trim() && (
            <p className={TASK_FORM_TAG_NO_MATCH_CLASS}>{TASK_FORM_NO_MATCHING_TAGS}</p>
          )}
        </div>

        <div className={TASK_FORM_ACTIONS_ROW_CLASS}>
          {isEdit && onDelete ? (
            <button
              type="button"
              onClick={onDelete}
              disabled={isSubmitting}
              className={TASK_FORM_DELETE_BUTTON_CLASS}
            >
              <TrashIcon className="h-4 w-4" aria-hidden="true" />
              {TASK_FORM_DELETE_LABEL}
            </button>
          ) : (
            <div />
          )}

          <div className={TASK_FORM_ACTIONS_GROUP_CLASS}>
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className={TASK_FORM_CANCEL_BUTTON_CLASS}
            >
              {TASK_FORM_CANCEL_LABEL}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={TASK_FORM_SUBMIT_BUTTON_CLASS}
            >
              {isSubmitting && (
                <div className={TASK_FORM_LOADING_SPINNER_CLASS} role="status" aria-hidden="true" />
              )}
              {isEdit ? TASK_FORM_SAVE_LABEL : TASK_FORM_CREATE_LABEL}
            </button>
          </div>
        </div>

        {submitError && (
          <p role="alert" className={TASK_FORM_SUBMIT_ERROR_CLASS}>
            {submitError}
          </p>
        )}
      </form>
    );
  },
);

TaskForm.displayName = 'TaskForm';
