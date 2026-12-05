'use client';

import { useEffect, useRef, useState } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { usePerformanceTier } from '@/features/perf/useFxTier';

const CYPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%/_';

export function DecodeTextBlock({
  text,
  className,
  durationMs = 1100,
}: {
  text: string;
  className?: string;
  durationMs?: number;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { isRevealed } = useReveal(ref, { once: true });
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const [rendered, setRendered] = useState(text);

  useEffect(() => {
    if (!isRevealed || reducedMotion || !fxEnabled) {
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const settledIndex = Math.floor(progress * text.length);

      if (progress >= 1) {
        setRendered(text);
        return;
      }

      // Reveal settled prose progressively while scrambling only a tiny 6-char cursor frontier.
      let out = '';
      for (let i = 0; i < text.length; i++) {
        const ch = text[i] ?? '';
        if (i < settledIndex || ch === ' ' || ch === '.' || ch === ',' || ch === '-') {
          out += ch;
        } else if (i < settledIndex + 6) {
          out += CYPHER_CHARS[(i + Math.floor(progress * 20)) % CYPHER_CHARS.length] ?? ch;
        } else {
          out += '·';
        }
      }
      setRendered(out);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isRevealed, reducedMotion, fxEnabled, text, durationMs]);

  const display = reducedMotion || !fxEnabled ? text : rendered;

  return (
    <p ref={ref} className={className} aria-label={text}>
      {display}
    </p>
  );
}
