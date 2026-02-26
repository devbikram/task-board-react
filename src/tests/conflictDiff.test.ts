import { describe, it, expect } from 'vitest';
import { computeFieldDiffs, hasOverlappingChanges } from '../utils/conflictDiff';
import type { Task } from '../types';

// ── Fixtures ────────────────────────────────────────────────────────

const baseTask: Task = {
  id: 'task-1',
  title: 'Fix login bug',
  description: 'Login page throws 500',
  status: 'todo',
  priority: 'high',
  assignee: 'Alice Johnson',
  tags: ['bug'],
  createdAt: 1000,
  updatedAt: 1000,
};

/** Helper — clone base with overrides */
function variant(overrides: Partial<Task> = {}): Task {
  return { ...baseTask, ...overrides };
}

// ── computeFieldDiffs ───────────────────────────────────────────────

describe('computeFieldDiffs', () => {
  it('returns empty array when nothing changed', () => {
    const diffs = computeFieldDiffs(baseTask, baseTask, baseTask);
    expect(diffs).toEqual([]);
  });

  it('detects a local-only title change', () => {
    const local = variant({ title: 'Fix logout bug' });
    const diffs = computeFieldDiffs(baseTask, local, baseTask);

    expect(diffs).toHaveLength(1);
    expect(diffs[0]).toMatchObject({
      field: 'title',
      label: 'Title',
      baseValue: 'Fix login bug',
      localValue: 'Fix logout bug',
      externalValue: 'Fix login bug',
      localChanged: true,
      externalChanged: false,
    });
  });

  it('detects an external-only priority change', () => {
    const external = variant({ priority: 'low' });
    const diffs = computeFieldDiffs(baseTask, baseTask, external);

    expect(diffs).toHaveLength(1);
    expect(diffs[0]).toMatchObject({
      field: 'priority',
      label: 'Priority',
      localChanged: false,
      externalChanged: true,
    });
  });

  it('formats status values as display labels', () => {
    const local = variant({ status: 'in-progress' });
    const diffs = computeFieldDiffs(baseTask, local, baseTask);

    expect(diffs).toHaveLength(1);
    expect(diffs[0].baseValue).toBe('To Do');
    expect(diffs[0].localValue).toBe('In Progress');
    expect(diffs[0].externalValue).toBe('To Do');
  });

  it('capitalises priority values for display', () => {
    const external = variant({ priority: 'medium' });
    const diffs = computeFieldDiffs(baseTask, baseTask, external);

    expect(diffs[0].baseValue).toBe('High');
    expect(diffs[0].externalValue).toBe('Medium');
  });

  it('detects overlapping change on same field (true conflict)', () => {
    const local = variant({ title: 'Local rename' });
    const external = variant({ title: 'External rename' });
    const diffs = computeFieldDiffs(baseTask, local, external);

    expect(diffs).toHaveLength(1);
    expect(diffs[0].localChanged).toBe(true);
    expect(diffs[0].externalChanged).toBe(true);
    expect(diffs[0].localValue).toBe('Local rename');
    expect(diffs[0].externalValue).toBe('External rename');
  });

  it('detects non-overlapping changes on different fields', () => {
    const local = variant({ title: 'New title' });
    const external = variant({ priority: 'low' });
    const diffs = computeFieldDiffs(baseTask, local, external);

    expect(diffs).toHaveLength(2);
    const titleDiff = diffs.find((d) => d.field === 'title')!;
    const priorityDiff = diffs.find((d) => d.field === 'priority')!;

    expect(titleDiff.localChanged).toBe(true);
    expect(titleDiff.externalChanged).toBe(false);
    expect(priorityDiff.localChanged).toBe(false);
    expect(priorityDiff.externalChanged).toBe(true);
  });

  it('detects assignee and description changes', () => {
    const local = variant({ description: 'Updated description' });
    const external = variant({ assignee: 'Bob Smith' });
    const diffs = computeFieldDiffs(baseTask, local, external);

    expect(diffs).toHaveLength(2);
    expect(diffs.map((d) => d.field).sort()).toEqual(['assignee', 'description']);
  });

  it('handles multiple simultaneous changes', () => {
    const local = variant({ title: 'New', status: 'done', assignee: 'Eve Davis' });
    const external = variant({ priority: 'low', status: 'in-progress' });
    const diffs = computeFieldDiffs(baseTask, local, external);

    // title (local), status (both), priority (external), assignee (local)
    expect(diffs).toHaveLength(4);

    const statusDiff = diffs.find((d) => d.field === 'status')!;
    expect(statusDiff.localChanged).toBe(true);
    expect(statusDiff.externalChanged).toBe(true);
  });
});

// ── hasOverlappingChanges ───────────────────────────────────────────

describe('hasOverlappingChanges', () => {
  it('returns false for empty diffs', () => {
    expect(hasOverlappingChanges([])).toBe(false);
  });

  it('returns false when only one side changed', () => {
    const local = variant({ title: 'Renamed' });
    const diffs = computeFieldDiffs(baseTask, local, baseTask);
    expect(hasOverlappingChanges(diffs)).toBe(false);
  });

  it('returns false for non-overlapping changes on different fields', () => {
    const local = variant({ title: 'New title' });
    const external = variant({ priority: 'low' });
    const diffs = computeFieldDiffs(baseTask, local, external);
    expect(hasOverlappingChanges(diffs)).toBe(false);
  });

  it('returns true when both sides changed the same field', () => {
    const local = variant({ status: 'done' });
    const external = variant({ status: 'in-progress' });
    const diffs = computeFieldDiffs(baseTask, local, external);
    expect(hasOverlappingChanges(diffs)).toBe(true);
  });

  it('returns true when at least one field overlaps among many changes', () => {
    const local = variant({ title: 'Mine', priority: 'low' });
    const external = variant({ priority: 'medium', assignee: 'Bob Smith' });
    const diffs = computeFieldDiffs(baseTask, local, external);
    // title = local only, priority = both, assignee = external only
    expect(hasOverlappingChanges(diffs)).toBe(true);
  });
});
