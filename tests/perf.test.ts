import { describe, expect, it } from 'vitest';
import { detectHardwareTier, downgradeFxTier } from '@/features/perf/detectHardwareTier';
import { usePerfStore } from '@/features/perf/perfStore';

describe('performance tier detection & hysteresis', () => {
  it('detects hardware tier conservatively without over-allocating FX', () => {
    expect(
      detectHardwareTier({
        hardwareConcurrency: 16,
        deviceMemory: 16,
        saveData: false,
        reducedMotion: true,
        gpuRenderer: 'NVIDIA RTX 4070',
      }),
    ).toBe('OFF');

    expect(
      detectHardwareTier({
        hardwareConcurrency: 8,
        deviceMemory: 8,
        saveData: true,
        reducedMotion: false,
      }),
    ).toBe('LOW');

    expect(
      detectHardwareTier({
        hardwareConcurrency: 8,
        deviceMemory: 8,
        gpuRenderer: 'SwiftShader Software',
      }),
    ).toBe('LOW');

    expect(
      detectHardwareTier({
        hardwareConcurrency: 12,
        deviceMemory: 16,
        gpuRenderer: 'ANGLE (NVIDIA GeForce)',
      }),
    ).toBe('ULTRA');
  });

  it('downgrades tier only after sustained low FPS with hysteresis cooldown', () => {
    const store = usePerfStore.getState();
    store.initDetectedTier('ULTRA', null);
    expect(usePerfStore.getState().tier).toBe('ULTRA');

    // 2 low samples should not downgrade yet
    store.recordFpsSample(28, 1000);
    store.recordFpsSample(29, 2000);
    expect(usePerfStore.getState().tier).toBe('ULTRA');

    // 1 good sample resets streak
    store.recordFpsSample(58, 3000);
    expect(usePerfStore.getState().lowFpsStreak).toBe(0);

    // 3 consecutive low samples after cooldown triggers ULTRA -> HIGH
    store.recordFpsSample(25, 11_000);
    store.recordFpsSample(24, 12_000);
    store.recordFpsSample(24, 13_000);
    expect(usePerfStore.getState().tier).toBe('HIGH');

    // Immediately low FPS within cooldown window must NOT flap down to LOW
    store.recordFpsSample(15, 14_000);
    store.recordFpsSample(15, 15_000);
    store.recordFpsSample(15, 16_000);
    expect(usePerfStore.getState().tier).toBe('HIGH');
  });

  it('steps down cleanly via downgradeFxTier', () => {
    expect(downgradeFxTier('ULTRA')).toBe('HIGH');
    expect(downgradeFxTier('HIGH')).toBe('LOW');
    expect(downgradeFxTier('LOW')).toBe('OFF');
    expect(downgradeFxTier('OFF')).toBe('OFF');
  });
});
