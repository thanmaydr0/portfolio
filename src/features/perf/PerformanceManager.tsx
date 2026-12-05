'use client';

import { useEffect } from 'react';
import {
  detectHardwareTier,
  probeGpuRenderer,
  type FxTier,
} from './detectHardwareTier';
import { FX_STORAGE_KEY, FX_TIER_ORDER, usePerfStore } from './perfStore';
import { usePerformanceTier } from './useFxTier';

interface NavigatorWithHints extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

export function PerformanceManager() {
  const initDetectedTier = usePerfStore((s) => s.initDetectedTier);
  const recordFpsSample = usePerfStore((s) => s.recordFpsSample);
  const { effectiveTier, reducedMotion } = usePerformanceTier();

  useEffect(() => {
    const nav = navigator as NavigatorWithHints;
    const detected = detectHardwareTier({
      hardwareConcurrency: navigator.hardwareConcurrency,
      deviceMemory: nav.deviceMemory,
      saveData: nav.connection?.saveData,
      reducedMotion,
      gpuRenderer: probeGpuRenderer(),
    });

    let saved: FxTier | null = null;
    try {
      const raw = window.localStorage.getItem(FX_STORAGE_KEY) as FxTier | null;
      if (raw && FX_TIER_ORDER.includes(raw)) {
        saved = raw;
      }
    } catch {
      // Ignore storage errors.
    }

    if (!usePerfStore.getState().hasUserOverride) {
      initDetectedTier(detected, saved);
    }
  }, [initDetectedTier, reducedMotion]);

  useEffect(() => {
    const shouldSample =
      process.env.NODE_ENV === 'development' ||
      (effectiveTier !== 'OFF' && effectiveTier !== 'LOW');
    if (!shouldSample) return;

    let rafId = 0;
    let frames = 0;
    let windowStart = performance.now();

    const tick = (now: number) => {
      if (!document.hidden) {
        frames += 1;
        const elapsed = now - windowStart;
        if (elapsed >= 1000) {
          const measuredFps = Math.round((frames * 1000) / elapsed);
          recordFpsSample(measuredFps, now);
          frames = 0;
          windowStart = now;
        }
      } else {
        frames = 0;
        windowStart = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      frames = 0;
      windowStart = performance.now();
    };
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [effectiveTier, recordFpsSample]);

  return null;
}
