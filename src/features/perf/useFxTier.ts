'use client';

import { create } from 'zustand';
import { useEffect, useSyncExternalStore } from 'react';

export type FxTier = 'ULTRA' | 'HIGH' | 'LOW' | 'OFF';

const STORAGE_KEY = 'portfolio-fx-tier';
const TIER_ORDER: FxTier[] = ['ULTRA', 'HIGH', 'LOW', 'OFF'];

interface FxState {
  tier: FxTier;
  setTier: (tier: FxTier) => void;
  cycleTier: () => void;
}

export const useFxStore = create<FxState>((set, get) => ({
  tier: 'HIGH',
  setTier: (tier) => {
    set({ tier });
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_KEY, tier);
      } catch {
        // Ignore storage errors.
      }
    }
  },
  cycleTier: () => {
    const idx = TIER_ORDER.indexOf(get().tier);
    const next = TIER_ORDER[(idx + 1) % TIER_ORDER.length] ?? 'HIGH';
    get().setTier(next);
  },
}));

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotionPref(): boolean {
  return useSyncExternalStore(subscribeReducedMotion, getReducedMotionSnapshot, () => false);
}

/**
 * Phase 2 stub for FX tier & reduced motion.
 * Phase 3 will replace auto-detection with hardware hints + live FPS monitor.
 */
export function useFxTier() {
  const tier = useFxStore((s) => s.tier);
  const setTier = useFxStore((s) => s.setTier);
  const cycleTier = useFxStore((s) => s.cycleTier);
  const reducedMotion = useReducedMotionPref();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as FxTier | null;
      if (saved && TIER_ORDER.includes(saved)) {
        setTier(saved);
      }
    } catch {
      // Ignore storage errors.
    }
  }, [setTier]);

  const effectiveTier: FxTier = reducedMotion ? 'OFF' : tier;

  return {
    tier,
    effectiveTier,
    reducedMotion,
    setTier,
    cycleTier,
    fxEnabled: effectiveTier !== 'OFF',
  };
}
