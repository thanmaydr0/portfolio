'use client';

import { useEffect, useState } from 'react';
import { useFxTier } from '@/features/perf/useFxTier';

export interface TypewriterProps {
  text: string;
  speedMs?: number;
  className?: string;
}

export function Typewriter({ text, speedMs = 28, className }: TypewriterProps) {
  const { fxEnabled } = useFxTier();
  const [state, setState] = useState({ text, count: 0 });

  useEffect(() => {
    if (!fxEnabled) return;
    let current = 0;
    const id = window.setInterval(() => {
      current += 1;
      setState({ text, count: Math.min(current, text.length) });
      if (current >= text.length) {
        window.clearInterval(id);
      }
    }, speedMs);

    return () => window.clearInterval(id);
  }, [text, speedMs, fxEnabled]);

  const activeCount = state.text === text ? state.count : 0;
  const displayed = fxEnabled ? text.slice(0, activeCount) : text;

  return (
    <span className={className}>
      {displayed}
      {fxEnabled && activeCount < text.length && (
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-3.5 w-1.5 bg-[var(--accent-primary)] align-middle"
        />
      )}
    </span>
  );
}
