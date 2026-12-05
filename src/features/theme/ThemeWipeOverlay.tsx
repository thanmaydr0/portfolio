'use client';

import { motion } from 'framer-motion';
import { useEffect } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { useThemeStore } from './ThemeProvider';

export function ThemeWipeOverlay() {
  const wipe = useThemeStore((s) => s.wipe);
  const clearWipe = useThemeStore((s) => s.clearWipe);
  const { reducedMotion, fxEnabled } = usePerformanceTier();

  useEffect(() => {
    if (!wipe) return;
    const delay = reducedMotion || !fxEnabled ? 120 : 520;
    const timer = window.setTimeout(() => clearWipe(), delay);
    return () => window.clearTimeout(timer);
  }, [wipe, clearWipe, reducedMotion, fxEnabled]);

  if (!wipe || reducedMotion || !fxEnabled) return null;

  return (
    <motion.div
      key={wipe.id}
      aria-hidden="true"
      initial={{
        clipPath: `circle(0px at ${wipe.x}px ${wipe.y}px)`,
        opacity: 0.26,
      }}
      animate={{
        clipPath: `circle(150vmax at ${wipe.x}px ${wipe.y}px)`,
        opacity: 0,
      }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ backgroundColor: wipe.accentHex }}
      className="pointer-events-none fixed inset-0 z-[75]"
    />
  );
}
