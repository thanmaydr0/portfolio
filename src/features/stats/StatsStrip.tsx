'use client';

import { useEffect, useRef, useState } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import type { SiteStatsSummary } from './computeSiteStats';

interface StatTileProps {
  label: string;
  target: number;
  detail: string;
  active: boolean;
  animate: boolean;
}

function StatTile({ label, target, detail, active, animate }: StatTileProps) {
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!active || !animate) return;

    let rafId = 0;
    const duration = 850;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setValue(target);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, animate, target]);

  const displayed = animate && active ? value : target;

  return (
    <div className="chamfer-sm min-w-0 overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-panel)]/90 px-4 py-3.5">
      <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
        {label}
      </p>
      <p className="mt-1 font-mono text-3xl font-bold tracking-tight text-[var(--accent-primary)] tabular-nums">
        {displayed}
      </p>
      <p className="mt-1 font-mono text-[11px] leading-snug text-[var(--text-muted)]">
        {detail}
      </p>
    </div>
  );
}

export function StatsStrip({ stats }: { stats: SiteStatsSummary }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isRevealed } = useReveal(ref, { once: true });
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const animate = !reducedMotion && fxEnabled;

  return (
    <section
      aria-label="Verified repository and project statistics"
      ref={ref}
      className="space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
        <span>SYS//VERIFIED_TELEMETRY_STRIP</span>
        <span>COMPUTED FROM CONTENT/ &amp; GITHUB SNAPSHOT</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Public Repos"
          target={stats.publicRepoCount}
          detail="github.com/thanmaydr0 snapshot"
          active={isRevealed}
          animate={animate}
        />
        <StatTile
          label="Curated Projects"
          target={stats.projectCount}
          detail={`${stats.flagshipCount} Flagship · Full dossiers`}
          active={isRevealed}
          animate={animate}
        />
        <StatTile
          label="Code Languages"
          target={stats.languageCount}
          detail={stats.languagesList.join(' · ')}
          active={isRevealed}
          animate={animate}
        />
        <StatTile
          label="Stack Technologies"
          target={stats.uniqueTechCount}
          detail={`${stats.semesterEntriesCount} Semester log entries`}
          active={isRevealed}
          animate={animate}
        />
      </div>
    </section>
  );
}
