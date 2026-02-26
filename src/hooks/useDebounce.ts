import { useState, useEffect } from 'react';
import { DEFAULT_DEBOUNCE_DELAY_MS } from '../constants';

/**
 * Returns a debounced mirror of the input value.
 *
 * Why: delaying propagation reduces high-frequency recomputation for expensive
 * downstream consumers such as filtering, queries, or server lookups.
 */
export function useDebounce<T>(value: T, delayMs = DEFAULT_DEBOUNCE_DELAY_MS): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
