'use client';

import { useEffect, useState } from 'react';
import type { Profile } from '@/content/schemas';
import { useScrollStore } from '@/features/motion/scrollStore';
import { usePerformanceTier } from '@/features/perf/useFxTier';

function formatClock(timezone: string | null): string {
  const now = new Date();
  if (timezone) {
    try {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
    } catch {
      // Fallback below if timezone string is invalid.
    }
  }
  return now.toTimeString().slice(0, 8);
}

export function ViewportHud({ profile }: { profile: Profile }) {
  const progress = useScrollStore((s) => s.progress);
  const activeSection = useScrollStore((s) => s.activeSection);
  const { effectiveTier, fps } = usePerformanceTier();
  const [clock, setClock] = useState('--:--:--');

  const tz =
    profile.identity.showLocationAndTimezone && profile.identity.timezone
      ? profile.identity.timezone
      : null;

  useEffect(() => {
    const update = () => setClock(formatClock(tz));
    const raf = requestAnimationFrame(update);
    const id = window.setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, [tz]);

  const pct = String(Math.round(progress * 100)).padStart(3, '0');
  const coordX = String(Math.round(progress * 999)).padStart(3, '0');
  const coordY = String(profile.education.currentSemester * 24).padStart(3, '0');

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-30 select-none">
      {/* Desktop Edge Readouts */}
      <div className="fixed bottom-4 left-14 hidden items-center gap-4 border border-[var(--border-subtle)] bg-[var(--bg-void)]/85 px-3 py-1.5 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase backdrop-blur-sm lg:flex">
        <span className="text-[var(--accent-primary)]">
          {activeSection.index} {'//'} {activeSection.codename}
        </span>
        <span>SCRL {pct}%</span>
        <span>
          GRID X:{coordX} Y:{coordY}
        </span>
      </div>

      <div className="fixed right-6 bottom-4 hidden items-center gap-4 border border-[var(--border-subtle)] bg-[var(--bg-void)]/85 px-3 py-1.5 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase backdrop-blur-sm lg:flex">
        <span>SYS_CLK {clock}</span>
        <span>FX:{effectiveTier}</span>
        {process.env.NODE_ENV === 'development' && (
          <span className="text-[var(--accent-primary)]">{fps} FPS</span>
        )}
      </div>

      {/* Mobile Minimal Pill (non-overlapping) */}
      <div className="fixed bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/90 px-2.5 py-1 font-mono text-[10px] tracking-wider whitespace-nowrap text-[var(--text-muted)] uppercase backdrop-blur-sm lg:hidden">
        <span className="text-[var(--accent-primary)]">{activeSection.index}</span>
        <span>{activeSection.subtitle}</span>
        <span>·</span>
        <span>{Math.round(progress * 100)}%</span>
        {process.env.NODE_ENV === 'development' && (
          <>
            <span>·</span>
            <span className="text-[var(--accent-primary)]">{fps}fps</span>
          </>
        )}
      </div>
    </div>
  );
}
