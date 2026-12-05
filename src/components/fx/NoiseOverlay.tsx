'use client';

import { useFxTier } from '@/features/perf/useFxTier';

const NOISE_SVG = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch"/></filter><rect width="120" height="120" filter="url(#n)" opacity="0.5"/></svg>`,
);

export function NoiseOverlay() {
  const { effectiveTier } = useFxTier();
  if (effectiveTier === 'OFF' || effectiveTier === 'LOW') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 opacity-[0.045]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${NOISE_SVG}")`,
        backgroundRepeat: 'repeat',
      }}
    />
  );
}
