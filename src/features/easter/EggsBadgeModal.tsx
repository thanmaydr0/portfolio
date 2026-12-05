'use client';

import { Egg, Lock, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Chip, Modal } from '@/components/ui';
import { EASTER_EGG_CATALOG, useEasterEggStore } from './easterEggStore';

export function EggsBadgeModal({ showLabelOnMobile = false }: { showLabelOnMobile?: boolean }) {
  const { discovered, hydrate } = useEasterEggStore();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Easter eggs discovered: ${discovered.length} of ${EASTER_EGG_CATALOG.length}`}
        className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
      >
        <Egg className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
        <span className={showLabelOnMobile ? '' : 'hidden xl:inline'}>
          EGGS:{discovered.length}/{EASTER_EGG_CATALOG.length}
        </span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="SECRETS // EASTER_EGGS"
        telemetry={`${discovered.length} / ${EASTER_EGG_CATALOG.length} FOUND`}
      >
        <div className="space-y-3">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Hidden interactions scattered across the HUD, terminal shell, and DevTools console.
          </p>
          <ul className="space-y-2">
            {EASTER_EGG_CATALOG.map((egg) => {
              const found = discovered.includes(egg.id);
              return (
                <li
                  key={egg.id}
                  className={`flex items-start justify-between gap-3 border px-3 py-2 font-mono text-xs ${
                    found
                      ? 'border-[var(--border-accent)] bg-[var(--accent-primary)]/10'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-void)]/75'
                  }`}
                >
                  <div className="space-y-0.5">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--text-primary)]">
                      {found ? (
                        <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                      )}
                      {found ? egg.title : 'ENCRYPTED_SECRET'}
                    </span>
                    <p className="text-[11px] text-[var(--text-muted)]">{egg.hint}</p>
                  </div>
                  <Chip tone={found ? 'accent' : 'default'}>{found ? 'UNLOCKED' : 'LOCKED'}</Chip>
                </li>
              );
            })}
          </ul>
        </div>
      </Modal>
    </>
  );
}
