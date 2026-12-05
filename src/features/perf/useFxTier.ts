'use client';

import { useSyncExternalStore } from 'react';
import { FX_TIER_ORDER, usePerfStore } from './perfStore';
import type { FxTier } from './detectHardwareTier';

export type { FxTier };
export { FX_TIER_ORDER };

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

export function usePerformanceTier() {
  const tier = usePerfStore((s) => s.tier);
  const detectedTier = usePerfStore((s) => s.detectedTier);
  const fps = usePerfStore((s) => s.fps);
  const setTier = usePerfStore((s) => s.setTier);
  const cycleTier = usePerfStore((s) => s.cycleTier);
  const reducedMotion = useReducedMotionPref();

  const effectiveTier: FxTier = reducedMotion ? 'OFF' : tier;

  return {
    tier,
    detectedTier,
    effectiveTier,
    fps,
    reducedMotion,
    fxEnabled: effectiveTier !== 'OFF',
    setTier: (next: FxTier) => setTier(next, true),
    cycleTier,
  };
}

export const useFxTier = usePerformanceTier;
