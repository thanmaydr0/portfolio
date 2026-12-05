'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/features/perf/useFxTier';

export interface PinnedSceneProps {
  children: (progress: number) => ReactNode;
  scrollSpan?: string;
  className?: string;
}

export function PinnedScene({
  children,
  scrollSpan = '+=120%',
  className,
}: PinnedSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const { reducedMotion, fxEnabled } = usePerformanceTier();

  useEffect(() => {
    if (reducedMotion || !fxEnabled) return;
    const el = containerRef.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);

    // Pin only on viewports >= 768px so mobile scrolling remains lightweight and direct.
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top 14%',
        end: scrollSpan,
        pin: true,
        scrub: true,
        onUpdate: (self) => setProgress(self.progress),
      });

      return () => {
        trigger.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [scrollSpan, reducedMotion, fxEnabled]);

  return (
    <div ref={containerRef} className={className}>
      {children(reducedMotion || !fxEnabled ? 1 : progress)}
    </div>
  );
}
