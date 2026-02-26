import type { Task, FieldDiff } from '../types';
import {
  CONFLICT_DIFFABLE_FIELDS,
  CONFLICT_FIELD_LABEL_KEYS,
  CONFLICT_PRIORITY_LABEL_KEYS,
  CONFLICT_STATUS_LABELS,
  type ConflictDiffableField,
} from '../constants';
import { t } from '../i18n/t';

type FieldFormatter = (value: string) => string;

const IDENTITY_FORMATTER: FieldFormatter = (value) => value;

const FIELD_FORMATTERS: Partial<Record<ConflictDiffableField, FieldFormatter>> = {
  status: (value) => CONFLICT_STATUS_LABELS[value as keyof typeof CONFLICT_STATUS_LABELS] ?? value,
  priority: (value) => {
    const priority = value as keyof typeof CONFLICT_PRIORITY_LABEL_KEYS;
    const key = CONFLICT_PRIORITY_LABEL_KEYS[priority];
    return key ? t(key) : value;
  },
};

const toComparableString = (task: Task, field: ConflictDiffableField): string => {
  const value = task[field];
  return String(value ?? '');
};

/**
 * Computes field-level differences across base, local, and external task states.
 *
 * Why: a normalized diff model allows the conflict UI to render and reason about
 * overlap consistently regardless of the underlying field type.
 */
export function computeFieldDiffs(
  base: Task,
  local: Task,
  external: Task,
): FieldDiff[] {
  const diffs: FieldDiff[] = [];

  for (const field of CONFLICT_DIFFABLE_FIELDS) {
    const baseRaw = toComparableString(base, field);
    const localRaw = toComparableString(local, field);
    const externalRaw = toComparableString(external, field);

    const localChanged = localRaw !== baseRaw;
    const externalChanged = externalRaw !== baseRaw;
    if (!localChanged && !externalChanged) continue;

    const format = FIELD_FORMATTERS[field] ?? IDENTITY_FORMATTER;

    diffs.push({
      field,
      label: t(CONFLICT_FIELD_LABEL_KEYS[field]),
      baseValue: format(baseRaw),
      localValue: format(localRaw),
      externalValue: format(externalRaw),
      localChanged,
      externalChanged,
    });
  }

  return diffs;
}

/**
 * Returns true when local and external edits overlap on any field.
 *
 * Why: overlap detection drives higher-urgency messaging before users resolve conflicts.
 */
export function hasOverlappingChanges(diffs: FieldDiff[]): boolean {
  return diffs.some((d) => d.localChanged && d.externalChanged);
}
