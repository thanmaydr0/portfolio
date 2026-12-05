'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { HeroFallback } from './HeroFallback';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';

const DynamicMegacityCanvas = dynamic(() => import('./MegacityCanvas'), {
  ssr: false,
  loading: () => <HeroFallback mode="off" />,
});

export function HeroCanvasShell({ heroSectionId }: { heroSectionId: string }) {
  const { effectiveTier } = usePerformanceTier();
  const containerRef = useRef<HTMLDivElement>(null);
  const [afterFirstPaint, setAfterFirstPaint] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  // Defer WebGL chunk loading until after first browser paint for fast FCP/LCP.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setAfterFirstPaint(true);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  // Pause 3D render loop when hero leaves the viewport.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const showOff = effectiveTier === 'OFF';
  const showLow = effectiveTier === 'LOW';
  const show3D = afterFirstPaint && !showOff && !showLow;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {showOff && <HeroFallback mode="off" />}
      {showLow && <HeroFallback mode="low" />}
      {!afterFirstPaint && !showOff && !showLow && <HeroFallback mode="off" />}
      {show3D && (
        <WebGLErrorBoundary fallback={<HeroFallback mode="low" />}>
          <DynamicMegacityCanvas
            tier={effectiveTier}
            heroSectionId={heroSectionId}
            isHeroVisible={isVisible}
          />
        </WebGLErrorBoundary>
      )}

      {/* Protective contrast scrim keeping left/bottom copy legible while preserving city glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(5,6,10,0.76) 0%, rgba(5,6,10,0.42) 50%, rgba(5,6,10,0.12) 100%), linear-gradient(180deg, rgba(5,6,10,0.28) 0%, transparent 32%, transparent 74%, rgba(5,6,10,0.82) 100%)',
        }}
      />
    </div>
  );
}
