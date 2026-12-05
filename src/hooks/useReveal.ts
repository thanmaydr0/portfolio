'use client';

import { useEffect, useState, type RefObject } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';

export interface UseRevealOptions {
  once?: boolean;
  threshold?: number;
  rootMargin?: string;
}

export function useReveal<T extends HTMLElement>(
  ref: RefObject<T | null>,
  { once = true, threshold = 0.15, rootMargin = '0px 0px -8% 0px' }: UseRevealOptions = {},
): { isRevealed: boolean; reducedMotion: boolean } {
  const { reducedMotion } = usePerformanceTier();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setRevealed(false);
          }
        }
      },
      { threshold, rootMargin },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, once, threshold, rootMargin]);

  return { isRevealed: revealed, reducedMotion };
}
