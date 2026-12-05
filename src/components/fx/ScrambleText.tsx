'use client';

import { useEffect, useRef, useState } from 'react';
import { useFxTier } from '@/features/perf/useFxTier';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#*';

export interface ScrambleTextProps {
  text: string;
  className?: string;
  durationMs?: number;
}

export function ScrambleText({ text, className, durationMs = 550 }: ScrambleTextProps) {
  const { fxEnabled } = useFxTier();
  const ref = useRef<HTMLSpanElement>(null);
  const [output, setOutput] = useState(text);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    if (!fxEnabled) return;
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [fxEnabled]);

  useEffect(() => {
    if (!triggered || !fxEnabled) return;

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const revealed = Math.floor(progress * text.length);

      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' ';
          if (idx < revealed) return char;
          return GLYPHS[(idx + Math.floor(progress * 12)) % GLYPHS.length] ?? char;
        })
        .join('');

      setOutput(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setOutput(text);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [triggered, fxEnabled, text, durationMs]);

  return (
    <span ref={ref} className={className}>
      {fxEnabled && triggered ? output : text}
    </span>
  );
}
