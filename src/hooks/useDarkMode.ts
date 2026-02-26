import { useState, useCallback, useEffect } from 'react';
import {
  PREFERS_DARK_MEDIA_QUERY,
  THEME_DARK_VALUE,
  THEME_LIGHT_VALUE,
  THEME_STORAGE_KEY,
} from '../constants';

/**
 * Resolves initial dark-mode preference from persisted choice or OS setting.
 *
 * Why: reading this once at initialization prevents a light→dark flicker on first paint.
 */
function getInitialDark(): boolean {
  if (typeof window === 'undefined') return false;

  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === THEME_DARK_VALUE) return true;
  if (stored === THEME_LIGHT_VALUE) return false;

  return window.matchMedia(PREFERS_DARK_MEDIA_QUERY).matches;
}

/**
 * Applies the Tailwind `dark` class to the root element.
 *
 * Why: class-based theme switching keeps CSS concerns declarative and avoids per-component theme branching.
 */
function applyTheme(dark: boolean) {
  const root = document.documentElement;
  if (dark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

/**
 * Persists and exposes app-wide dark mode state.
 *
 * Why: centralizing theme side effects (DOM class + storage) in one hook keeps UI components pure.
 */
export function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDark);

  useEffect(() => {
    applyTheme(isDark);
    localStorage.setItem(
      THEME_STORAGE_KEY,
      isDark ? THEME_DARK_VALUE : THEME_LIGHT_VALUE,
    );
  }, [isDark]);

  const toggle = useCallback(() => setIsDark((prev) => !prev), []);

  return { isDark, toggle } as const;
}
