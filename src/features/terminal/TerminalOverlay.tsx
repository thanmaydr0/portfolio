'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';
import { TerminalShell } from './TerminalShell';
import { useTerminalStore } from './terminalStore';
import type { TerminalContextData } from './virtualFs';

export function TerminalOverlay({ data }: { data: TerminalContextData }) {
  const { isOpen, toggleOpen, setOpen } = useTerminalStore();
  const { reducedMotion } = usePerformanceTier();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setOpen(false);
        return;
      }

      if (e.key === '`' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]')) {
          return;
        }
        e.preventDefault();
        toggleOpen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, toggleOpen, setOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Interactive cyberpunk terminal overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.08 : MOTION_DURATIONS.fast }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.08 : MOTION_DURATIONS.normal, ease: MOTION_EASINGS.hud }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close terminal overlay"
              className="absolute -top-9 right-0 inline-flex cursor-pointer items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-muted)] uppercase hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Close (Esc)</span>
            </button>
            <TerminalShell
              data={data}
              mode="overlay"
              onRequestClose={() => setOpen(false)}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
