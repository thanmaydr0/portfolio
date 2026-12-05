'use client';

import { create } from 'zustand';
import { soundEngine } from './soundEngine';

const SOUND_PREF_KEY = 'portfolio-sound-pref';
const SOUND_VOL_KEY = 'portfolio-sound-volume';
const SOUND_AMBIENT_KEY = 'portfolio-sound-ambient';

interface SoundState {
  enabled: boolean;
  preferredOn: boolean;
  volume: number;
  ambientEnabled: boolean;
  setEnabled: (next: boolean) => Promise<void>;
  toggleEnabled: () => Promise<void>;
  setVolume: (vol: number) => void;
  setAmbientEnabled: (next: boolean) => void;
  syncFromStorage: () => void;
}

export const useSoundStore = create<SoundState>((set, get) => ({
  // Always OFF on initial mount so nothing autoplays without a user gesture.
  enabled: false,
  preferredOn: false,
  volume: 0.35,
  ambientEnabled: true,

  setEnabled: async (next) => {
    const { volume, ambientEnabled } = get();
    try {
      window.localStorage.setItem(SOUND_PREF_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage errors.
    }

    if (!next) {
      soundEngine.stopDrone();
      set({ enabled: false, preferredOn: false });
      return;
    }

    const ok = await soundEngine.unlock(volume);
    if (!ok) {
      set({ enabled: false });
      return;
    }

    set({ enabled: true, preferredOn: true });
    soundEngine.playOpen();
    if (ambientEnabled && !document.hidden) {
      soundEngine.startDrone();
    }
  },

  toggleEnabled: async () => {
    await get().setEnabled(!get().enabled);
  },

  setVolume: (vol) => {
    const clamped = Math.max(0, Math.min(1, vol));
    set({ volume: clamped });
    soundEngine.setVolume(clamped);
    try {
      window.localStorage.setItem(SOUND_VOL_KEY, String(clamped));
    } catch {
      // Ignore storage errors.
    }
  },

  setAmbientEnabled: (next) => {
    const { enabled } = get();
    set({ ambientEnabled: next });
    try {
      window.localStorage.setItem(SOUND_AMBIENT_KEY, next ? '1' : '0');
    } catch {
      // Ignore storage errors.
    }
    if (enabled && next && !document.hidden) {
      soundEngine.startDrone();
    } else {
      soundEngine.stopDrone();
    }
  },

  syncFromStorage: () => {
    if (typeof window === 'undefined') return;
    try {
      const rawPref = window.localStorage.getItem(SOUND_PREF_KEY);
      const rawVol = window.localStorage.getItem(SOUND_VOL_KEY);
      const rawAmb = window.localStorage.getItem(SOUND_AMBIENT_KEY);

      const parsedVol = rawVol !== null ? Number.parseFloat(rawVol) : 0.35;
      set({
        preferredOn: rawPref === '1',
        volume: Number.isFinite(parsedVol) ? Math.max(0, Math.min(1, parsedVol)) : 0.35,
        ambientEnabled: rawAmb === null ? true : rawAmb === '1',
      });
    } catch {
      // Ignore storage errors.
    }
  },
}));
