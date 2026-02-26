import { describe, it, expect } from 'vitest';
import { validateTaskForm, validateField } from '../utils/validation';
import type { CreateTaskInput } from '../types';

const VALID_FORM: CreateTaskInput = {
  title: 'Implement auth',
  description: 'Add login and signup flows',
  status: 'todo',
  priority: 'high',
  assignee: 'Alice Johnson',
  tags: ['frontend'],
};

describe('validateTaskForm', () => {
  it('returns valid for a complete form', () => {
    const result = validateTaskForm(VALID_FORM);
    expect(result.valid).toBe(true);
    expect(Object.keys(result.errors)).toHaveLength(0);
  });

  it('flags missing title', () => {
    const result = validateTaskForm({ ...VALID_FORM, title: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toBe('Title is required');
  });

  it('flags whitespace-only title as missing', () => {
    const result = validateTaskForm({ ...VALID_FORM, title: '   ' });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toBe('Title is required');
  });

  it('flags title exceeding 100 characters', () => {
    const result = validateTaskForm({ ...VALID_FORM, title: 'x'.repeat(101) });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toContain('100');
  });

  it('flags missing description', () => {
    const result = validateTaskForm({ ...VALID_FORM, description: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.description).toBe('Description is required');
  });

  it('flags description exceeding 500 characters', () => {
    const result = validateTaskForm({ ...VALID_FORM, description: 'y'.repeat(501) });
    expect(result.valid).toBe(false);
    expect(result.errors.description).toContain('500');
  });

  it('flags missing assignee', () => {
    const result = validateTaskForm({ ...VALID_FORM, assignee: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.assignee).toBe('Assignee is required');
  });

  it('flags whitespace-only assignee as missing', () => {
    const result = validateTaskForm({ ...VALID_FORM, assignee: '   ' });
    expect(result.valid).toBe(false);
    expect(result.errors.assignee).toBe('Assignee is required');
  });

  it('collects multiple errors at once', () => {
    const result = validateTaskForm({ ...VALID_FORM, title: '', description: '', assignee: '' });
    expect(result.valid).toBe(false);
    expect(result.errors.title).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.assignee).toBeDefined();
  });

  it('allows optional tags and priority (no errors on those fields)', () => {
    const result = validateTaskForm({ ...VALID_FORM, tags: [], priority: 'low' });
    expect(result.valid).toBe(true);
  });
});

describe('validateField', () => {
  it('returns undefined for a valid title', () => {
    expect(validateField('title', 'Hello')).toBeUndefined();
  });

  it('returns error for empty title', () => {
    expect(validateField('title', '')).toBe('Title is required');
  });

  it('returns undefined for a valid description', () => {
    expect(validateField('description', 'Some desc')).toBeUndefined();
  });

  it('returns error for empty description', () => {
    expect(validateField('description', '')).toBe('Description is required');
  });

  it('returns error for empty assignee', () => {
    expect(validateField('assignee', '')).toBe('Assignee is required');
  });

  it('returns error for whitespace-only assignee', () => {
    expect(validateField('assignee', '   ')).toBe('Assignee is required');
  });

  it('returns undefined for non-validated fields', () => {
    expect(validateField('priority', '')).toBeUndefined();
    expect(validateField('tags', '')).toBeUndefined();
  });
});
