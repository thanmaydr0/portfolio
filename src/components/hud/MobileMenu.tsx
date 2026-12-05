'use client';

import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';
import { Search, Terminal, X } from 'lucide-react';
import { useEffect } from 'react';
import type { Profile } from '@/content/schemas';
import { EggsBadgeModal } from '@/features/easter/EggsBadgeModal';
import { usePaletteStore } from '@/features/palette/paletteStore';
import { useFxTier } from '@/features/perf/useFxTier';
import { SoundControl } from '@/features/sound/SoundControl';
import { useTerminalStore } from '@/features/terminal/terminalStore';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  sections: Profile['sections'];
  alias: string;
}

export function MobileMenu({ open, onClose, sections, alias }: MobileMenuProps) {
  const { reducedMotion } = useFxTier();
  const setPaletteOpen = usePaletteStore((s) => s.setOpen);
  const setTerminalOpen = useTerminalStore((s) => s.setOpen);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.08 : MOTION_DURATIONS.fast }}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-void)]/97 p-6 backdrop-blur-md lg:hidden"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <span className="font-mono text-xs tracking-[0.2em] text-[var(--accent-primary)] uppercase">
              {alias} {'//'} NAV_MENU
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="cursor-pointer p-2 text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
            <SoundControl />
            <EggsBadgeModal showLabelOnMobile />
            <button
              type="button"
              onClick={() => {
                onClose();
                setPaletteOpen(true);
              }}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)]"
            >
              <Search className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              Palette
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                setTerminalOpen(true);
              }}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)]"
            >
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              Shell
            </button>
          </div>

          <nav aria-label="Mobile sections" className="mt-6 flex flex-1 flex-col gap-3 overflow-y-auto">
            {sections.map((section, idx) => (
              <motion.div
                key={section.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: reducedMotion ? 0.08 : MOTION_DURATIONS.normal,
                  delay: reducedMotion ? 0 : idx * 0.04,
                  ease: MOTION_EASINGS.hud,
                }}
              >
                <Link
                  href={section.href}
                  onClick={onClose}
                  className="chamfer-sm flex items-baseline justify-between border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 transition-colors hover:border-[var(--accent-primary)]"
                >
                  <span className="text-lg font-semibold text-[var(--text-primary)]">
                    {section.subtitle}
                  </span>
                  <span className="font-mono text-xs text-[var(--accent-primary)]">
                    {section.index} {'//'} {section.codename}
                  </span>
                </Link>
              </motion.div>
            ))}
          </nav>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
