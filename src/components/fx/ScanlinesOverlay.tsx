'use client';

import { useFxTier } from '@/features/perf/useFxTier';

export function ScanlinesOverlay() {
  const { effectiveTier } = useFxTier();
  if (effectiveTier === 'OFF' || effectiveTier === 'LOW') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-[0.06]"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to bottom, transparent 0px, transparent 2px, rgba(255,255,255,0.6) 3px, transparent 4px)',
      }}
    />
  );
}
