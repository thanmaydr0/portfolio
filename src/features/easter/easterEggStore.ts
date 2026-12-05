'use client';

import { create } from 'zustand';
import { soundEngine } from '@/features/sound/soundEngine';
import { useSoundStore } from '@/features/sound/soundStore';

export type EasterEggId =
  | 'konami'
  | 'screensaver'
  | 'console'
  | 'lore'
  | 'sudo'
  | 'matrix'
  | '404';

export interface EasterEggDefinition {
  id: EasterEggId;
  title: string;
  hint: string;
}

export const EASTER_EGG_CATALOG: EasterEggDefinition[] = [
  { id: 'konami', title: 'Konami Protocol', hint: 'Classic arcade sequence on the keyboard.' },
  { id: 'screensaver', title: 'Idle Ghost Rain', hint: 'Leave the terminal unattended for 60s (or preview).' },
  { id: 'console', title: 'DevTools Ghost', hint: 'Open browser DevTools console & follow the prompt.' },
  { id: 'lore', title: 'Side-Channel Lore', hint: 'Inspect the hidden lore panel inside 01 // IDENTITY.DAT.' },
  { id: 'sudo', title: 'Privilege Escalation', hint: 'Politely ask root access in the terminal to hire me.' },
  { id: 'matrix', title: 'Digital Rain', hint: 'Invoke the cipher stream inside the terminal shell.' },
  { id: '404', title: 'Lost Memory Sector', hint: 'Probe a nonexistent route to reach SIGNAL LOST.' },
];

const STORAGE_KEY = 'portfolio-easter-eggs';

interface EasterEggState {
  discovered: EasterEggId[];
  lastUnlocked: EasterEggId | null;
  hydrate: () => void;
  unlockEgg: (id: EasterEggId) => boolean;
  clearToast: () => void;
}

export const useEasterEggStore = create<EasterEggState>((set, get) => ({
  discovered: [],
  lastUnlocked: null,

  hydrate: () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const validIds = new Set<string>(EASTER_EGG_CATALOG.map((e) => e.id));
      const clean = parsed.filter(
        (id): id is EasterEggId => typeof id === 'string' && validIds.has(id),
      );
      set({ discovered: Array.from(new Set(clean)) });
    } catch {
      // Ignore invalid local storage payload.
    }
  },

  unlockEgg: (id) => {
    const { discovered } = get();
    if (discovered.includes(id)) return false;

    const next = [...discovered, id];
    set({ discovered: next, lastUnlocked: id });

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors.
      }
    }

    if (useSoundStore.getState().enabled) {
      soundEngine.playUnlock();
    }
    return true;
  },

  clearToast: () => set({ lastUnlocked: null }),
}));
