import { useEffect, useId } from 'react';
import {
  RENDER_DEBUG_DISABLED_MESSAGE,
  RENDER_DEBUG_ENABLED_MESSAGE,
  RENDER_DEBUG_WINDOW_COUNTS_KEY,
  RENDER_DEBUG_WINDOW_ENABLE_KEY,
  RENDER_LOG_PREFIX,
} from '../constants';

type RenderDebugWindow = Window & {
  [RENDER_DEBUG_WINDOW_ENABLE_KEY]?: (on?: boolean) => void;
  [RENDER_DEBUG_WINDOW_COUNTS_KEY]?: () => Record<string, number>;
};

let enabled = false;
const counts = new Map<string, number>();
const instanceCounts = new Map<string, number>();

/**
 * Toggles render logging and resets counters when enabling.
 *
 * Why: clearing counters on enable gives a fresh baseline for the current profiling session.
 */
export function enableRenderDebug(on = true): void {
  enabled = on;
  if (on) {
    counts.clear();
    console.log(RENDER_DEBUG_ENABLED_MESSAGE);
  } else {
    console.log(RENDER_DEBUG_DISABLED_MESSAGE);
  }
}

/**
 * Returns aggregate render count for a labeled component stream.
 *
 * Why: exposing a read API allows tests/debug tools to inspect counts without touching internals.
 */
export function getRenderCount(label: string): number {
  return counts.get(label) ?? 0;
}

/**
 * Clears all aggregate render counters.
 *
 * Why: useful for isolating measurements between interactions during manual profiling.
 */
export function resetRenderCounts(): void {
  counts.clear();
}

/**
 * Tracks per-instance renders and optionally logs aggregate counts.
 *
 * Why: per-instance and global counters together help detect both noisy rerenders
 * and unexpectedly duplicated component mounts.
 */
export function useRenderCount(label: string): number {
  const instanceId = useId();
  const instanceKey = `${label}::${instanceId}`;
  const instanceCount = (instanceCounts.get(instanceKey) ?? 0) + 1;
  instanceCounts.set(instanceKey, instanceCount);

  useEffect(
    () => () => {
      instanceCounts.delete(instanceKey);
    },
    [instanceKey],
  );

  if (enabled) {
    const global = (counts.get(label) ?? 0) + 1;
    counts.set(label, global);
    console.log(
      `${RENDER_LOG_PREFIX} ${label} — instance #${instanceCount}, global #${global}`,
    );
  }

  return instanceCount;
}

/** Exposes debug helpers on window in non-production builds. */
if (!import.meta.env.PROD && typeof window !== 'undefined') {
  const debugWindow = window as RenderDebugWindow;
  debugWindow[RENDER_DEBUG_WINDOW_ENABLE_KEY] = enableRenderDebug;
  debugWindow[RENDER_DEBUG_WINDOW_COUNTS_KEY] = () => Object.fromEntries(counts);
}
