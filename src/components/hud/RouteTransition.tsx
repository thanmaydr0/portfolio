'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

/**
 * Glitch / data-stream shutter wipe triggered on client route changes.
 * Disabled when prefers-reduced-motion or FX tier is OFF (template.tsx handles fade).
 */
export function RouteTransition() {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const [wipingPath, setWipingPath] = useState<string | null>(null);
  const { fxEnabled, reducedMotion } = usePerformanceTier();

  useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    if (reducedMotion || !fxEnabled) return;

    const rafId = requestAnimationFrame(() => setWipingPath(pathname));
    const timer = window.setTimeout(() => setWipingPath(null), 360);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [pathname, fxEnabled, reducedMotion]);

  if (reducedMotion || !fxEnabled) return null;

  return (
    <AnimatePresence>
      {wipingPath && (
        <motion.div
          key={wipingPath}
          aria-hidden="true"
          initial={{ scaleX: 1, opacity: 0.92 }}
          animate={{ scaleX: 0, opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATIONS.normal, ease: MOTION_EASINGS.hud }}
          style={{ transformOrigin: 'right center' }}
          className="pointer-events-none fixed inset-0 z-[65] flex flex-col justify-between bg-[var(--bg-void)]/90"
        >
          <div className="h-1 w-full bg-[var(--accent-primary)]" />
          <div className="mx-auto flex items-center gap-3 font-mono text-xs tracking-[0.3em] text-[var(--accent-primary)] uppercase">
            <span>SYS//STREAM_SYNC</span>
            <span>{wipingPath}</span>
          </div>
          <div className="h-1 w-full bg-[var(--accent-secondary)]" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
