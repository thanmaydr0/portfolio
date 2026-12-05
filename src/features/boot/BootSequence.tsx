'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import type { Profile } from '@/content/schemas';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

const BOOT_STORAGE_KEY = 'portfolio-boot-done';

interface BootSequenceProps {
  profile: Profile;
  projectCount: number;
}

export function BootSequence({ profile, projectCount }: BootSequenceProps) {
  const { effectiveTier, reducedMotion } = usePerformanceTier();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  const dismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(BOOT_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors.
    }
    setVisible(false);
  }, []);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(BOOT_STORAGE_KEY) === '1') {
        return;
      }
    } catch {
      return;
    }

    const showRaf = requestAnimationFrame(() => {
      setVisible(true);
      setProgress(reducedMotion ? 100 : 12);
    });

    return () => cancelAnimationFrame(showRaf);
  }, [reducedMotion]);

  useEffect(() => {
    if (!visible) return;

    const totalMs = reducedMotion ? 900 : 2400;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / totalMs) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const autoDismiss = window.setTimeout(dismiss, totalMs + 180);
    const onKeyDown = () => dismiss();

    window.addEventListener('keydown', onKeyDown, { once: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(autoDismiss);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible, reducedMotion, dismiss]);

  const locationLine =
    profile.identity.showLocationAndTimezone && profile.identity.location
      ? `NODE_LOC: ${profile.identity.location}`
      : `NODE_ORG: ${profile.education.institution}`;

  const logLines = [
    `BIOS // ${profile.identity.alias} KERNEL_INIT`,
    `IDENTITY_LINK: ${profile.identity.displayName} [${profile.education.degree}]`,
    `${locationLine} // SEM_0${profile.education.currentSemester}`,
    `MISSION_DB_INDEXED: ${String(projectCount).padStart(2, '0')} PROJECTS // ${profile.purpose.availabilityBadge.toUpperCase()}`,
    `PERF_CALIBRATION: FX=${effectiveTier} // UPLINK_READY`,
  ];

  const revealedLines = reducedMotion
    ? logLines.length
    : Math.max(1, Math.ceil((progress / 100) * logLines.length));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="System boot sequence"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATIONS.normal, ease: MOTION_EASINGS.hud }}
          onClick={dismiss}
          className="fixed inset-0 z-[70] flex cursor-pointer flex-col justify-between bg-[var(--bg-void)]/98 p-6 sm:p-10"
        >
          <div className="flex items-center justify-between font-mono text-xs tracking-[0.2em] text-[var(--accent-primary)] uppercase">
            <span>
              {profile.identity.alias} {'//'} BOOT_SEQ
            </span>
            <span>{progress}%</span>
          </div>

          <div className="mx-auto w-full max-w-2xl space-y-5">
            <div className="chamfer-md border border-[var(--border-accent)] bg-[var(--bg-panel)] p-5 sm:p-6">
              <div className="space-y-2 font-mono text-xs sm:text-sm">
                {logLines.slice(0, revealedLines).map((line, i) => (
                  <p
                    key={line}
                    className={
                      i === logLines.length - 1
                        ? 'text-[var(--accent-primary)]'
                        : 'text-[var(--text-primary)]'
                    }
                  >
                    <span className="mr-2 text-[var(--text-muted)]">&gt;</span>
                    {line}
                  </p>
                ))}
              </div>

              <div className="mt-6 space-y-2">
                <div
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Boot sequence progress"
                  className="h-2 w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                >
                  <div
                    className="h-full bg-[var(--accent-primary)] transition-[width] duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dismiss();
              }}
              className="chamfer-sm cursor-pointer border border-[var(--border-accent)] bg-[var(--bg-panel)] px-4 py-2 font-mono text-xs tracking-[0.2em] text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              TAP / PRESS ANY KEY TO SKIP
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
