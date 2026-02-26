import React from 'react';
import { FILTER_HIGHLIGHT_MARK_CLASS_NAME } from '../constants';
import type { TaskFilterState } from '../types';

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Highlights case-insensitive query matches with `<mark>` wrappers.
 *
 * Why: preserving original text order while emphasizing only matches improves scanability without changing content.
 */
export function highlightMatch(text: string, query: string): React.ReactNode {
  const normalizedQuery = query.trim();
  if (!normalizedQuery || !text) return text;

  const escaped = escapeRegExp(normalizedQuery);
  const splitRegex = new RegExp(`(${escaped})`, 'gi');
  const testRegex = new RegExp(`^${escaped}$`, 'i');
  const parts = text.split(splitRegex);

  if (parts.length === 1) return text;

  return parts.map((part, i) =>
    testRegex.test(part) ? (
      <mark key={i} className={FILTER_HIGHLIGHT_MARK_CLASS_NAME}>
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/**
 * Counts active (non-default) filter controls.
 *
 * Why: a single source for this count keeps toolbar badges and clear-all affordances in sync.
 */
export function countActiveFilters(filters: Pick<TaskFilterState, 'search' | 'priority' | 'assignee'>): number {
  let count = 0;
  if (filters.search.trim()) count++;
  if (filters.priority !== 'all') count++;
  if (filters.assignee.trim()) count++;
  return count;
}
