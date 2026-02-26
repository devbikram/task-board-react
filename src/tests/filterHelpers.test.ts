import { describe, it, expect } from 'vitest';
import { countActiveFilters } from '../utils/filterHelpers';

// Note: highlightMatch returns ReactNodes which are hard to assert in a
// pure unit test without a DOM renderer, so we test countActiveFilters
// (pure logic) here and rely on the existing integration tests + type
// checks for highlightMatch.

describe('countActiveFilters', () => {
  it('returns 0 when all filters are default', () => {
    expect(countActiveFilters({ search: '', priority: 'all', assignee: '' })).toBe(0);
  });

  it('counts search as 1', () => {
    expect(countActiveFilters({ search: 'hello', priority: 'all', assignee: '' })).toBe(1);
  });

  it('counts priority as 1', () => {
    expect(countActiveFilters({ search: '', priority: 'high', assignee: '' })).toBe(1);
  });

  it('counts assignee as 1', () => {
    expect(countActiveFilters({ search: '', priority: 'all', assignee: 'Alice' })).toBe(1);
  });

  it('counts multiple active filters', () => {
    expect(countActiveFilters({ search: 'x', priority: 'low', assignee: 'Bob' })).toBe(3);
  });

  it('counts two active filters correctly', () => {
    expect(countActiveFilters({ search: 'test', priority: 'medium', assignee: '' })).toBe(2);
  });

  it('does not count whitespace-only search', () => {
    expect(countActiveFilters({ search: '   ', priority: 'all', assignee: '' })).toBe(0);
  });

  it('does not count whitespace-only assignee', () => {
    expect(countActiveFilters({ search: '', priority: 'all', assignee: '   ' })).toBe(0);
  });
});
