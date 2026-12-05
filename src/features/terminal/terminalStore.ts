'use client';

import { create } from 'zustand';

interface TerminalUiState {
  isOpen: boolean;
  history: string[];
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  pushHistory: (cmd: string) => void;
  clearHistory: () => void;
}

export const useTerminalStore = create<TerminalUiState>((set) => ({
  isOpen: false,
  history: [],
  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set((s) => ({ isOpen: !s.isOpen })),
  pushHistory: (cmd) =>
    set((s) => ({
      history:
        s.history[s.history.length - 1] === cmd
          ? s.history
          : [...s.history.slice(-49), cmd],
    })),
  clearHistory: () => set({ history: [] }),
}));
