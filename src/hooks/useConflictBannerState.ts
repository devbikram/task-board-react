import { useState, useMemo, useCallback } from 'react';
import type { Task } from '../types';
import {
  CONFLICT_BANNER_ACCEPT_THEIRS_ACTION,
  CONFLICT_BANNER_ACTOR_NAME_SPLIT,
  CONFLICT_BANNER_KEEP_MINE_ACTION,
  CONFLICT_TIME_JUST_NOW_LABEL,
  CONFLICT_TIME_JUST_NOW_MAX_SECONDS,
  CONFLICT_TIME_MINUTES_SUFFIX,
  CONFLICT_TIME_MINUTE_MAX_SECONDS,
  CONFLICT_TIME_SECONDS_SUFFIX,
} from '../constants';
import { useTaskStore } from '../store/taskStore';
import { computeFieldDiffs, hasOverlappingChanges } from '../utils/conflictDiff';

interface UseConflictBannerStateParams {
  localDraft: Task;
}

/**
 * Builds derived state and actions for conflict-resolution UI.
 *
 * Why: extracting memoized diff calculations and action handlers keeps
 * the banner component focused on rendering and accessibility semantics.
 */
export function useConflictBannerState({ localDraft }: UseConflictBannerStateParams) {
  const conflict = useTaskStore((state) => state.conflict);
  const resolveConflict = useTaskStore((state) => state.resolveConflict);
  const [showDiff, setShowDiff] = useState(false);

  const diffs = useMemo(() => {
    if (!conflict) return [];
    return computeFieldDiffs(conflict.baseTask, localDraft, conflict.externalTask);
  }, [conflict, localDraft]);

  const overlapping = useMemo(() => hasOverlappingChanges(diffs), [diffs]);

  const actorFirstName = useMemo(
    () => conflict?.actor.split(CONFLICT_BANNER_ACTOR_NAME_SPLIT)[0] ?? '',
    [conflict?.actor],
  );

  const toggleDiff = useCallback(() => {
    setShowDiff((current) => !current);
  }, []);

  const keepMine = useCallback(() => {
    resolveConflict(CONFLICT_BANNER_KEEP_MINE_ACTION);
  }, [resolveConflict]);

  const acceptTheirs = useCallback(() => {
    resolveConflict(CONFLICT_BANNER_ACCEPT_THEIRS_ACTION);
  }, [resolveConflict]);

  return {
    conflict,
    showDiff,
    diffs,
    overlapping,
    actorFirstName,
    toggleDiff,
    keepMine,
    acceptTheirs,
  };
}

/**
 * Converts conflict detection timestamp into concise relative time.
 *
 * Why: short labels are easier to scan in warning UI where space is constrained.
 */
export function formatConflictTime(timestamp: number): string {
  const secondsElapsed = Math.round((Date.now() - timestamp) / 1000);
  if (secondsElapsed < CONFLICT_TIME_JUST_NOW_MAX_SECONDS) return CONFLICT_TIME_JUST_NOW_LABEL;
  if (secondsElapsed < CONFLICT_TIME_MINUTE_MAX_SECONDS) {
    return `${secondsElapsed}${CONFLICT_TIME_SECONDS_SUFFIX}`;
  }
  return `${Math.floor(secondsElapsed / 60)}${CONFLICT_TIME_MINUTES_SUFFIX}`;
}
