'use client';

import { create } from 'zustand';
import { downgradeFxTier, type FxTier } from './detectHardwareTier';

export const FX_STORAGE_KEY = 'portfolio-fx-tier';
export const FX_TIER_ORDER: FxTier[] = ['ULTRA', 'HIGH', 'LOW', 'OFF'];

interface PerfState {
  tier: FxTier;
  detectedTier: FxTier;
  hasUserOverride: boolean;
  fps: number;
  lowFpsStreak: number;
  lastDowngradeAt: number;
  initDetectedTier: (detected: FxTier, saved: FxTier | null) => void;
  setTier: (tier: FxTier, manual?: boolean) => void;
  cycleTier: () => void;
  setFps: (fps: number) => void;
  recordFpsSample: (fps: number, now: number) => void;
}

function persistTier(tier: FxTier): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FX_STORAGE_KEY, tier);
  } catch {
    // Ignore storage errors in private/restricted modes.
  }
}

export const usePerfStore = create<PerfState>((set, get) => ({
  tier: 'HIGH',
  detectedTier: 'HIGH',
  hasUserOverride: false,
  fps: 60,
  lowFpsStreak: 0,
  lastDowngradeAt: 0,

  initDetectedTier: (detected, saved) => {
    set({
      detectedTier: detected,
      tier: saved ?? detected,
      hasUserOverride: saved !== null,
    });
  },

  setTier: (tier, manual = true) => {
    if (manual) persistTier(tier);
    set({
      tier,
      hasUserOverride: manual ? true : get().hasUserOverride,
      lowFpsStreak: 0,
    });
  },

  cycleTier: () => {
    const idx = FX_TIER_ORDER.indexOf(get().tier);
    const next = FX_TIER_ORDER[(idx + 1) % FX_TIER_ORDER.length] ?? 'HIGH';
    get().setTier(next, true);
  },

  setFps: (fps) => set({ fps }),

  /**
   * Hysteresis downgrade: requires 3 consecutive low-FPS 1s samples
   * and enforces a 10s cooldown so tiers never oscillate up and down.
   */
  recordFpsSample: (fps, now) => {
    const state = get();
    if (state.tier === 'OFF' || state.tier === 'LOW') {
      set({ fps, lowFpsStreak: 0 });
      return;
    }

    const threshold = state.tier === 'ULTRA' ? 36 : 26;
    if (fps < threshold) {
      const nextStreak = state.lowFpsStreak + 1;
      const cooldownElapsed = now - state.lastDowngradeAt > 10_000;
      if (nextStreak >= 3 && cooldownElapsed) {
        const nextTier = downgradeFxTier(state.tier);
        set({
          fps,
          tier: nextTier,
          lowFpsStreak: 0,
          lastDowngradeAt: now,
        });
        return;
      }
      set({ fps, lowFpsStreak: nextStreak });
    } else {
      set({ fps, lowFpsStreak: 0 });
    }
  },
}));
