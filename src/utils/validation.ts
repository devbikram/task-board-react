import type { CreateTaskInput } from '../types';
import { DESCRIPTION_MAX_LENGTH, TITLE_MAX_LENGTH } from '../constants';
import { t } from '../i18n/t';

export type FieldErrors = Partial<Record<keyof CreateTaskInput, string>>;

export interface ValidationResult {
  valid: boolean;
  errors: FieldErrors;
}

/** Fields with validation rules. */
type ValidatedField = 'title' | 'description' | 'assignee';

type FieldValidator = (value: string) => string | undefined;

const isBlank = (value: string) => value.trim().length === 0;

const validateTitle: FieldValidator = (value) => {
  const normalized = value.trim();
  if (!normalized) return t('validation.title.required');
  if (normalized.length > TITLE_MAX_LENGTH) {
    return t('validation.title.maxLength', { max: TITLE_MAX_LENGTH });
  }
  return undefined;
};

const validateDescription: FieldValidator = (value) => {
  const normalized = value.trim();
  if (!normalized) return t('validation.description.required');
  if (normalized.length > DESCRIPTION_MAX_LENGTH) {
    return t('validation.description.maxLength', { max: DESCRIPTION_MAX_LENGTH });
  }
  return undefined;
};

const validateAssignee: FieldValidator = (value) => {
  if (isBlank(value)) return t('validation.assignee.required');
  return undefined;
};

/** Central validator map used by form-level and field-level validation. */
const FIELD_VALIDATORS: Record<ValidatedField, FieldValidator> = {
  title: validateTitle,
  description: validateDescription,
  assignee: validateAssignee,
};

const VALIDATED_FIELDS: readonly ValidatedField[] = ['title', 'description', 'assignee'];

const toValidatedField = (field: keyof CreateTaskInput): ValidatedField | null => {
  if (field === 'title' || field === 'description' || field === 'assignee') return field;
  return null;
};

/**
 * Validates the full task form and returns field-level errors.
 *
 * Why: aggregating validation in one pass ensures submit-time feedback is complete and deterministic.
 */
export function validateTaskForm(form: CreateTaskInput): ValidationResult {
  const errors: FieldErrors = {};

  for (const field of VALIDATED_FIELDS) {
    const error = FIELD_VALIDATORS[field](form[field]);
    if (error) {
      errors[field] = error;
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates one field value and returns its error, if any.
 *
 * Why: field-level validation supports blur/change feedback without running full-form validation.
 */
export function validateField(
  field: keyof CreateTaskInput,
  value: string,
): string | undefined {
  const validated = toValidatedField(field);
  if (!validated) return undefined;
  return FIELD_VALIDATORS[validated](value);
}
