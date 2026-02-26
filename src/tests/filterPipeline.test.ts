/**
 * Filter + sort pipeline tests.
 *
 * The production filtering lives inside `useFilteredTasksUnsorted` (a
 * React hook) which wraps a pure filter/sort pipeline.  Rather than
 * rendering a component, we directly replicate the filter logic here
 * against a fixed task set to test all combinatorial cases.
 *
 * This keeps tests fast (no JSDOM rendering) and focused on behaviour.
 */

import { describe, it, expect } from 'vitest';
import type { Task, TaskFilterState, SortOption } from '../types';
import { applyTaskFilters, sortTasks } from '../utils/taskQuery';

function applyFilters(tasks: Task[], filters: TaskFilterState): Task[] {
  return applyTaskFilters(tasks, filters);
}

function applySort(tasks: Task[], sortBy: SortOption): Task[] {
  return sortTasks(tasks, sortBy);
}

// ─── Test fixtures ──────────────────────────────────────────────────

const TASKS: Task[] = [
  {
    id: '1',
    title: 'Fix login page',
    description: 'Users cannot sign in with SSO',
    status: 'todo',
    priority: 'high',
    assignee: 'Alice Johnson',
    tags: ['bug'],
    createdAt: 1000,
    updatedAt: 1000,
  },
  {
    id: '2',
    title: 'Add dark mode',
    description: 'Theme toggle in settings',
    status: 'in-progress',
    priority: 'medium',
    assignee: 'Bob Smith',
    tags: ['feature'],
    createdAt: 2000,
    updatedAt: 2000,
  },
  {
    id: '3',
    title: 'Write API docs',
    description: 'Document REST endpoints for login',
    status: 'done',
    priority: 'low',
    assignee: 'Alice Johnson',
    tags: ['docs'],
    createdAt: 3000,
    updatedAt: 3000,
  },
  {
    id: '4',
    title: 'Upgrade database',
    description: 'Migrate from Postgres 14 to 16',
    status: 'todo',
    priority: 'high',
    assignee: 'Carol Williams',
    tags: ['devops'],
    createdAt: 4000,
    updatedAt: 4000,
  },
  {
    id: '5',
    title: 'Fix CSS alignment',
    description: 'Buttons misaligned on mobile',
    status: 'in-progress',
    priority: 'low',
    assignee: 'Bob Smith',
    tags: ['bug', 'frontend'],
    createdAt: 5000,
    updatedAt: 5000,
  },
];

const NO_FILTER: TaskFilterState = { search: '', priority: 'all', assignee: '' };

// ─── Individual filter axes ─────────────────────────────────────────

describe('search filter', () => {
  it('matches title (case-insensitive)', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'fix' });
    expect(result.map((t) => t.id)).toEqual(['1', '5']);
  });

  it('matches description', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'login' });
    // 'login' appears in task 1 title AND task 3 description
    expect(result.map((t) => t.id)).toEqual(['1', '3']);
  });

  it('matches assignee name', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'carol' });
    expect(result.map((t) => t.id)).toEqual(['4']);
  });

  it('returns all tasks when search is empty', () => {
    expect(applyFilters(TASKS, NO_FILTER)).toHaveLength(5);
  });

  it('returns empty when nothing matches', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'zzzzz' });
    expect(result).toHaveLength(0);
  });
});

describe('priority filter', () => {
  it('filters by high priority', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, priority: 'high' });
    expect(result.map((t) => t.id)).toEqual(['1', '4']);
  });

  it('filters by low priority', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, priority: 'low' });
    expect(result.map((t) => t.id)).toEqual(['3', '5']);
  });

  it('filters by medium priority', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, priority: 'medium' });
    expect(result.map((t) => t.id)).toEqual(['2']);
  });

  it('"all" passes everything through', () => {
    expect(applyFilters(TASKS, NO_FILTER)).toHaveLength(5);
  });
});

describe('assignee filter', () => {
  it('filters by exact assignee match', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, assignee: 'Bob Smith' });
    expect(result.map((t) => t.id)).toEqual(['2', '5']);
  });

  it('returns nothing for unknown assignee', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, assignee: 'Nobody' });
    expect(result).toHaveLength(0);
  });
});

// ─── Combined filters ──────────────────────────────────────────────

describe('combined filters', () => {
  it('search + priority narrows results', () => {
    // 'fix' matches tasks 1 (high), 5 (low).  priority=high → task 1 only.
    const result = applyFilters(TASKS, {
      search: 'fix',
      priority: 'high',
      assignee: '',
    });
    expect(result.map((t) => t.id)).toEqual(['1']);
  });

  it('search + assignee narrows results', () => {
    // 'login' matches tasks 1, 3 (both Alice).  assignee='Alice Johnson' → both.
    const result = applyFilters(TASKS, {
      search: 'login',
      priority: 'all',
      assignee: 'Alice Johnson',
    });
    expect(result.map((t) => t.id)).toEqual(['1', '3']);
  });

  it('priority + assignee narrows results', () => {
    // Bob has tasks 2 (medium) and 5 (low).  priority=low → task 5 only.
    const result = applyFilters(TASKS, {
      search: '',
      priority: 'low',
      assignee: 'Bob Smith',
    });
    expect(result.map((t) => t.id)).toEqual(['5']);
  });

  it('search + priority + assignee — all three filters together', () => {
    // 'fix' matches 1, 5.  priority=low → 5.  assignee='Bob Smith' → 5.
    const result = applyFilters(TASKS, {
      search: 'fix',
      priority: 'low',
      assignee: 'Bob Smith',
    });
    expect(result.map((t) => t.id)).toEqual(['5']);
  });

  it('all three filters with no overlap → empty', () => {
    // 'database' matches task 4 (Carol, high).  priority=low → none.
    const result = applyFilters(TASKS, {
      search: 'database',
      priority: 'low',
      assignee: 'Carol Williams',
    });
    expect(result).toHaveLength(0);
  });

  it('search matches description while other filters further restrict', () => {
    // 'SSO' appears in task 1 description.  priority=high + assignee=Alice → task 1.
    const result = applyFilters(TASKS, {
      search: 'sso',
      priority: 'high',
      assignee: 'Alice Johnson',
    });
    expect(result.map((t) => t.id)).toEqual(['1']);
  });
});

// ─── Sort ───────────────────────────────────────────────────────────

describe('sort', () => {
  it('sorts by createdAt descending (newest first)', () => {
    const sorted = applySort(TASKS, 'createdAt');
    expect(sorted.map((t) => t.id)).toEqual(['5', '4', '3', '2', '1']);
  });

  it('sorts by priority (high → medium → low)', () => {
    const sorted = applySort(TASKS, 'priority');
    const priorities = sorted.map((t) => t.priority);
    // high, high, medium, low, low
    expect(priorities).toEqual(['high', 'high', 'medium', 'low', 'low']);
  });

  it('sorts by title alphabetically', () => {
    const sorted = applySort(TASKS, 'title');
    const titles = sorted.map((t) => t.title);
    expect(titles).toEqual([
      'Add dark mode',
      'Fix CSS alignment',
      'Fix login page',
      'Upgrade database',
      'Write API docs',
    ]);
  });
});

// ─── Filter + Sort combined ─────────────────────────────────────────

describe('filter then sort', () => {
  it('filters first, then sorts the reduced set', () => {
    // Filter: priority = high → tasks 1, 4
    const filtered = applyFilters(TASKS, { ...NO_FILTER, priority: 'high' });
    // Sort by title → 'Fix login page', 'Upgrade database'
    const sorted = applySort(filtered, 'title');
    expect(sorted.map((t) => t.title)).toEqual([
      'Fix login page',
      'Upgrade database',
    ]);
  });

  it('search + sort by priority', () => {
    // 'fix' → tasks 1 (high), 5 (low).  Sort by priority → 1, 5.
    const filtered = applyFilters(TASKS, { ...NO_FILTER, search: 'fix' });
    const sorted = applySort(filtered, 'priority');
    expect(sorted.map((t) => t.id)).toEqual(['1', '5']);
  });
});

// ─── Edge cases ─────────────────────────────────────────────────────

describe('edge cases', () => {
  it('empty task list returns empty for any filter', () => {
    expect(applyFilters([], { search: 'x', priority: 'high', assignee: 'A' })).toEqual([]);
  });

  it('single task matches all filters → returned', () => {
    const single = [TASKS[0]]; // Alice, high, 'Fix login page'
    const result = applyFilters(single, {
      search: 'fix',
      priority: 'high',
      assignee: 'Alice Johnson',
    });
    expect(result).toHaveLength(1);
  });

  it('single task fails one filter → excluded', () => {
    const single = [TASKS[0]]; // priority: high
    const result = applyFilters(single, {
      search: 'fix',
      priority: 'low', // mismatch
      assignee: 'Alice Johnson',
    });
    expect(result).toHaveLength(0);
  });

  it('search is case-insensitive across all fields', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'ALICE JOHNSON' });
    // Matches assignee on tasks 1 and 3
    expect(result.map((t) => t.id)).toEqual(['1', '3']);
  });

  it('trims search query before matching', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: '  fix  ' });
    expect(result.map((t) => t.id)).toEqual(['1', '5']);
  });

  it('ignores whitespace-only assignee filter', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, assignee: '   ' });
    expect(result).toHaveLength(5);
  });

  it('partial word match works for search', () => {
    const result = applyFilters(TASKS, { ...NO_FILTER, search: 'gra' });
    // 'Upgrade' in task 4
    expect(result.map((t) => t.id)).toEqual(['4']);
  });
});
