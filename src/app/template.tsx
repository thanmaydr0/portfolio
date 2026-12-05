'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

export default function Template({ children }: { children: ReactNode }) {
  const { reducedMotion } = usePerformanceTier();

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
        ease: MOTION_EASINGS.hud,
      }}
    >
      {children}
    </motion.div>
  );
}
