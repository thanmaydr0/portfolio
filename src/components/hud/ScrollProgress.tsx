'use client';

import { useScrollStore } from '@/features/motion/scrollStore';

export function ScrollProgress() {
  const progress = useScrollStore((s) => s.progress);
  const pct = Math.round(progress * 1000) / 10;

  return (
    <div aria-hidden="true" className="fixed top-0 right-0 left-0 z-50 h-[2px] bg-transparent">
      <div
        className="h-full bg-[var(--accent-primary)] transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
