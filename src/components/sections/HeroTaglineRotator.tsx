'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

export function HeroTaglineRotator({ lines }: { lines: string[] }) {
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion || !fxEnabled || lines.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % lines.length);
    }, 3600);
    return () => window.clearInterval(id);
  }, [lines.length, reducedMotion, fxEnabled]);

  const activeLine = lines[reducedMotion || !fxEnabled ? 0 : index] ?? lines[0] ?? '';

  if (reducedMotion || !fxEnabled) {
    return (
      <p className="max-w-2xl font-mono text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-base">
        {activeLine}
      </p>
    );
  }

  return (
    <div className="min-h-[3rem] sm:min-h-[2.25rem]" aria-live="polite">
      <AnimatePresence mode="wait">
        <motion.p
          key={activeLine}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: MOTION_DURATIONS.fast, ease: MOTION_EASINGS.hud }}
          className="max-w-2xl font-mono text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-base"
        >
          {activeLine}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
