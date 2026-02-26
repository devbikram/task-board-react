import type { Column, TaskPriority, TaskStatus } from '../types';

export const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'in-progress', 'done'];

export const TASK_PRIORITIES: readonly TaskPriority[] = ['low', 'medium', 'high'];

export const COLUMNS: readonly Column[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

export const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export const ASSIGNEES = [
  'Alice Johnson',
  'Bob Smith',
  'Carol Williams',
  'David Brown',
  'Eve Davis',
  'Frank Miller',
  'Grace Wilson',
  'Henry Moore',
] as const;

export const TAGS = [
  'frontend',
  'backend',
  'bug',
  'feature',
  'docs',
  'testing',
  'devops',
  'design',
  'performance',
  'security',
  'refactor',
  'ux',
] as const;
