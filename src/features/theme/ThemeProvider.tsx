'use client';

import { create } from 'zustand';
import { useEffect } from 'react';
import { DEFAULT_THEME, isThemeId, THEMES, type ThemeId } from './themes';

const STORAGE_KEY = 'portfolio-theme';

interface ThemeState {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  cycleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: DEFAULT_THEME,
  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.theme = theme;
    }
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, theme);
      } catch {
        // Ignore storage errors in restricted contexts.
      }
    }
  },
  cycleTheme: () => {
    const idx = THEMES.findIndex((t) => t.id === get().theme);
    const next = THEMES[(idx + 1) % THEMES.length] ?? THEMES[0]!;
    get().setTheme(next.id);
  },
}));

export function ThemeSync() {
  const setTheme = useThemeStore((s) => s.setTheme);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isThemeId(saved)) {
        setTheme(saved);
        return;
      }
    } catch {
      // Ignore storage read errors.
    }
    document.documentElement.dataset.theme = DEFAULT_THEME;
  }, [setTheme]);

  return null;
}
