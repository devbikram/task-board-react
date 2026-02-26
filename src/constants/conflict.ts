import type { TaskStatus } from '../types';
import { COLUMNS } from './task';
import type { TranslationKey } from '../i18n/t';

export const CONFLICT_DIFFABLE_FIELDS = [
  'title',
  'description',
  'status',
  'priority',
  'assignee',
] as const;

export type ConflictDiffableField = (typeof CONFLICT_DIFFABLE_FIELDS)[number];

export const CONFLICT_FIELD_LABEL_KEYS: Record<ConflictDiffableField, TranslationKey> = {
  title: 'taskForm.labels.title',
  description: 'taskForm.labels.description',
  status: 'taskForm.labels.status',
  priority: 'taskForm.labels.priority',
  assignee: 'taskForm.labels.assignee',
};

export const CONFLICT_PRIORITY_LABEL_KEYS: Record<'low' | 'medium' | 'high', TranslationKey> = {
  low: 'filters.priority.low',
  medium: 'filters.priority.medium',
  high: 'filters.priority.high',
};

export const CONFLICT_STATUS_LABELS: Record<TaskStatus, string> = COLUMNS.reduce(
  (acc, column) => {
    acc[column.id] = column.title;
    return acc;
  },
  {} as Record<TaskStatus, string>,
);
