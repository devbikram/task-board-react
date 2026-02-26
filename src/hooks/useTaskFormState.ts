import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import type { CreateTaskInput, Task } from '../types';
import {
  TAGS,
  createTaskFormInitialState,
  getTaskFormTagContainerClass,
  TASK_FORM_FIELDS,
  TASK_FORM_KEYS,
  TASK_FORM_PRIORITY_OPTIONS,
  TASK_FORM_SUBMIT_ERROR_FALLBACK,
} from '../constants';
import { validateTaskForm, validateField, type FieldErrors } from '../utils/validation';

export type TaskFormField = keyof CreateTaskInput;

interface UseTaskFormStateParams {
  task?: Task | null;
  onSubmit: (data: CreateTaskInput) => void | Promise<void>;
  onDraftChange?: (data: CreateTaskInput) => void;
}

/**
 * Applies a single field validation result to the error map.
 *
 * Why: preserving object identity when possible avoids unnecessary rerenders
 * for fields that did not actually change validation state.
 */
function applyFieldError(
  previousErrors: FieldErrors,
  field: TaskFormField,
  error: string | undefined,
): FieldErrors {
  const currentError = previousErrors[field];

  if (!error) {
    if (currentError === undefined) return previousErrors;
    const nextErrors = { ...previousErrors };
    delete nextErrors[field];
    return nextErrors;
  }

  if (currentError === error) return previousErrors;
  return { ...previousErrors, [field]: error };
}

/**
 * Centralizes task-form behavior so the component can stay presentation-focused.
 *
 * Why: this hook isolates complex form state transitions (validation, draft sync,
 * tag interactions, and submit error handling) into a reusable unit that is easier
 * to test and evolve independently from JSX layout concerns.
 */
export function useTaskFormState({ task, onSubmit, onDraftChange }: UseTaskFormStateParams) {
  const titleRef = useRef<HTMLInputElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const tagDropdownRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState<CreateTaskInput>(() => createTaskFormInitialState(task));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Set<TaskFormField>>(new Set());
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [tagInput, setTagInput] = useState('');
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);

  const filteredTags = useMemo(
    () =>
      tagInput.trim()
        ? TAGS.filter(
            (tag) =>
              tag.toLowerCase().includes(tagInput.trim().toLowerCase()) &&
              !form.tags.includes(tag),
          )
        : TAGS.filter((tag) => !form.tags.includes(tag)),
    [tagInput, form.tags],
  );

  const selectedPriorityColor = useMemo(
    () => TASK_FORM_PRIORITY_OPTIONS.find((option) => option.value === form.priority)?.color ?? '',
    [form.priority],
  );

  const tagContainerClass = useMemo(
    () => getTaskFormTagContainerClass(tagDropdownOpen),
    [tagDropdownOpen],
  );

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  /** Closes the tag menu when clicking outside input/dropdown. */
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (
        tagDropdownRef.current &&
        !tagDropdownRef.current.contains(event.target as Node) &&
        tagInputRef.current &&
        !tagInputRef.current.contains(event.target as Node)
      ) {
        setTagDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /**
   * Produces per-field change handlers with immediate draft propagation.
   *
   * Why: creating this once per field keeps input wiring concise while ensuring
   * parent draft listeners receive the canonical next form object.
   */
  const handleChange = useCallback(
    (field: TaskFormField) =>
      (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const value = event.target.value;

        setForm((previousForm) => {
          const nextForm = { ...previousForm, [field]: value };
          onDraftChange?.(nextForm);
          return nextForm;
        });

        setErrors((previousErrors) => {
          if (!previousErrors[field]) return previousErrors;
          return applyFieldError(previousErrors, field, validateField(field, value));
        });
      },
    [onDraftChange],
  );

  /**
   * Produces per-field blur handlers for deferred validation and touched tracking.
   *
   * Why: validating on blur avoids noisy error states while users are still typing.
   */
  const handleBlur = useCallback(
    (field: TaskFormField) =>
      (event: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setTouched((previousTouched) => {
          if (previousTouched.has(field)) return previousTouched;
          const nextTouched = new Set(previousTouched);
          nextTouched.add(field);
          return nextTouched;
        });

        setErrors((previousErrors) =>
          applyFieldError(previousErrors, field, validateField(field, event.target.value)),
        );
      },
    [],
  );

  /** Stable per-field handlers minimize avoidable rerenders in inputs. */
  const handleTitleChange = useMemo(() => handleChange(TASK_FORM_FIELDS.TITLE), [handleChange]);
  const handleDescriptionChange = useMemo(
    () => handleChange(TASK_FORM_FIELDS.DESCRIPTION),
    [handleChange],
  );
  const handleAssigneeChange = useMemo(() => handleChange(TASK_FORM_FIELDS.ASSIGNEE), [handleChange]);
  const handleStatusChange = useMemo(() => handleChange(TASK_FORM_FIELDS.STATUS), [handleChange]);
  const handlePriorityChange = useMemo(() => handleChange(TASK_FORM_FIELDS.PRIORITY), [handleChange]);

  /** Adds a selected tag and keeps focus in the combobox input. */
  const addTag = useCallback(
    (tag: string) => {
      setForm((previousForm) => {
        if (previousForm.tags.includes(tag)) return previousForm;
        const nextForm = { ...previousForm, tags: [...previousForm.tags, tag] };
        onDraftChange?.(nextForm);
        return nextForm;
      });

      setTagInput('');
      tagInputRef.current?.focus();
    },
    [onDraftChange],
  );

  /** Removes a selected tag from the current draft. */
  const removeTag = useCallback(
    (tag: string) => {
      setForm((previousForm) => {
        const nextForm = { ...previousForm, tags: previousForm.tags.filter((currentTag) => currentTag !== tag) };
        onDraftChange?.(nextForm);
        return nextForm;
      });
    },
    [onDraftChange],
  );

  const handleTagInputKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      const trimmedInput = tagInput.trim();

      if (event.key === TASK_FORM_KEYS.ESCAPE) {
        setTagDropdownOpen(false);
        return;
      }

      if ((event.key === TASK_FORM_KEYS.ENTER || event.key === TASK_FORM_KEYS.COMMA) && trimmedInput) {
        event.preventDefault();
        if (filteredTags.length > 0) addTag(filteredTags[0]);
      }

      if (event.key === TASK_FORM_KEYS.BACKSPACE && !tagInput && form.tags.length > 0) {
        removeTag(form.tags[form.tags.length - 1]);
      }
    },
    [tagInput, filteredTags, addTag, removeTag, form.tags],
  );

  const handleTagInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setTagInput(event.target.value);
    setTagDropdownOpen(true);
  }, []);

  const handleTagInputFocus = useCallback(() => {
    setTagDropdownOpen(true);
  }, []);

  const focusTagInput = useCallback(() => {
    tagInputRef.current?.focus();
  }, []);

  /**
   * Validates and submits current form state.
   *
   * Why: this keeps submit concerns (validation, touched updates, error mapping)
   * in one flow so form rendering stays declarative.
   */
  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setSubmitError(null);

      const result = validateTaskForm(form);
      if (!result.valid) {
        setErrors(result.errors);
        setTouched((previousTouched) => {
          const nextTouched = new Set(previousTouched);
          for (const key of Object.keys(result.errors) as (keyof CreateTaskInput)[]) {
            nextTouched.add(key);
          }
          return nextTouched;
        });
        return;
      }

      try {
        await onSubmit(form);
      } catch (error) {
        setSubmitError(
          error instanceof Error && error.message
            ? error.message
            : TASK_FORM_SUBMIT_ERROR_FALLBACK,
        );
      }
    },
    [form, onSubmit],
  );

  const fieldError = useCallback(
    (field: TaskFormField) => (touched.has(field) && errors[field] ? errors[field] : undefined),
    [touched, errors],
  );

  return {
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
  };
}
