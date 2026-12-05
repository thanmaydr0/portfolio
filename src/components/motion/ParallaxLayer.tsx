'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePerformanceTier } from '@/features/perf/useFxTier';

export interface ParallaxLayerProps {
  children: ReactNode;
  offsetY?: number;
  className?: string;
}

export function ParallaxLayer({
  children,
  offsetY = 36,
  className,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { reducedMotion, fxEnabled } = usePerformanceTier();

  useEffect(() => {
    if (reducedMotion || !fxEnabled) return;
    const el = ref.current;
    if (!el) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y: -offsetY },
        {
          y: offsetY,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [offsetY, reducedMotion, fxEnabled]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
