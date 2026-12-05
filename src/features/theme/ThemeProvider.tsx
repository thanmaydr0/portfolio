'use client';

import { create } from 'zustand';
import { useEffect } from 'react';
import { DEFAULT_THEME, isThemeId, THEMES, type ThemeId } from './themes';

const STORAGE_KEY = 'portfolio-theme';

export interface ThemeWipeState {
  id: number;
  accentHex: string;
  x: number;
  y: number;
}

interface ThemeState {
  theme: ThemeId;
  wipe: ThemeWipeState | null;
  setTheme: (theme: ThemeId, origin?: { x: number; y: number } | null) => void;
  clearWipe: () => void;
  cycleTheme: (origin?: { x: number; y: number } | null) => void;
}

let wipeSeq = 1;

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: DEFAULT_THEME,
  wipe: null,
  setTheme: (theme, origin) => {
    const meta = THEMES.find((t) => t.id === theme) ?? THEMES[0]!;
    const shouldWipe = origin !== null;

    set({
      theme,
      wipe:
        shouldWipe && typeof window !== 'undefined'
          ? {
              id: wipeSeq++,
              accentHex: meta.primaryHex,
              x: origin?.x ?? window.innerWidth / 2,
              y: origin?.y ?? window.innerHeight / 2,
            }
          : null,
    });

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
  clearWipe: () => set({ wipe: null }),
  cycleTheme: (origin) => {
    const idx = THEMES.findIndex((t) => t.id === get().theme);
    const next = THEMES[(idx + 1) % THEMES.length] ?? THEMES[0]!;
    get().setTheme(next.id, origin);
  },
}));

export function ThemeSync() {
  const setTheme = useThemeStore((s) => s.setTheme);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isThemeId(saved)) {
        setTheme(saved, null);
        return;
      }
    } catch {
      // Ignore storage read errors.
    }
    document.documentElement.dataset.theme = DEFAULT_THEME;
  }, [setTheme]);

  return null;
}
