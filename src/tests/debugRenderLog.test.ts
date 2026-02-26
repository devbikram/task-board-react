import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import {
  enableRenderDebug,
  getRenderCount,
  resetRenderCounts,
  useRenderCount,
} from '../utils/debugRenderLog';

// ── setup / teardown ────────────────────────────────────────────────

beforeEach(() => {
  resetRenderCounts();
});

afterEach(() => {
  const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
  enableRenderDebug(false);
  spy.mockRestore();
});

// ── useRenderCount ──────────────────────────────────────────────────

describe('useRenderCount', () => {
  it('increments per-instance count on each render', () => {
    const { result, rerender } = renderHook(() => useRenderCount('TestComp'));
    expect(result.current).toBe(1);

    rerender();
    expect(result.current).toBe(2);

    rerender();
    expect(result.current).toBe(3);
  });

  it('does not log to console when debug is disabled', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    renderHook(() => useRenderCount('Silent'));
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it('logs to console when debug is enabled', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    enableRenderDebug(true);
    renderHook(() => useRenderCount('Chatty'));

    // enableRenderDebug itself logs once, then the hook logs once
    const renderLogs = spy.mock.calls.filter((c) =>
      String(c[0]).includes('[render]'),
    );
    expect(renderLogs.length).toBe(1);
    expect(renderLogs[0][0]).toContain('Chatty');
    spy.mockRestore();
  });

  it('tracks global counts across multiple hook instances', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    enableRenderDebug(true);

    renderHook(() => useRenderCount('Card'));
    renderHook(() => useRenderCount('Card'));
    renderHook(() => useRenderCount('Card'));

    expect(getRenderCount('Card')).toBe(3);
    spy.mockRestore();
  });
});

// ── getRenderCount / resetRenderCounts ──────────────────────────────

describe('getRenderCount', () => {
  it('returns 0 for unknown components', () => {
    expect(getRenderCount('Unknown')).toBe(0);
  });
});

describe('resetRenderCounts', () => {
  it('clears all accumulated counts', () => {
    const spy = vi.spyOn(console, 'log').mockImplementation(() => {});
    enableRenderDebug(true);

    renderHook(() => useRenderCount('A'));
    renderHook(() => useRenderCount('B'));

    expect(getRenderCount('A')).toBe(1);
    expect(getRenderCount('B')).toBe(1);

    resetRenderCounts();

    expect(getRenderCount('A')).toBe(0);
    expect(getRenderCount('B')).toBe(0);
    spy.mockRestore();
  });
});
