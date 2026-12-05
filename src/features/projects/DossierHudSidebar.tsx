'use client';

import { useEffect, useState } from 'react';
import { GaugeBar, HudPanel } from '@/components/ui';
import { useScrollStore } from '@/features/motion/scrollStore';
import { cn } from '@/lib/cn';

interface TocHeading {
  id: string;
  label: string;
}

export function DossierHudSidebar({ headings }: { headings: TocHeading[] }) {
  const progress = useScrollStore((s) => s.progress);
  const [activeId, setActiveId] = useState(headings[0]?.id ?? '');

  useEffect(() => {
    const els = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (els.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: [0.1, 0.5] },
    );

    for (const el of els) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  const pct = Math.round(progress * 100);

  return (
    <aside aria-label="Dossier table of contents" className="lg:sticky lg:top-24">
      <HudPanel title="DOSSIER // HUD_TOC" telemetry={`${pct}% READ`}>
        <div className="space-y-4">
          <GaugeBar label="Scroll Depth" value={pct} statusText={`${pct}%`} />

          <nav aria-label="Section index" className="space-y-1">
            {headings.map((item, idx) => {
              const isActive = item.id === activeId;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={cn(
                    'flex items-center justify-between border-l-2 px-3 py-1.5 font-mono text-xs uppercase transition-colors',
                    isActive
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--accent-primary)]/60 hover:text-[var(--text-primary)]',
                  )}
                >
                  <span>
                    0{idx + 1} {'//'} {item.label}
                  </span>
                </a>
              );
            })}
          </nav>
        </div>
      </HudPanel>
    </aside>
  );
}
