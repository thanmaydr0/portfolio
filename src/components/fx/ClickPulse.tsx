'use client';

import { useEffect, useState } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';

interface Pulse {
  id: number;
  x: number;
  y: number;
}

export function ClickPulse() {
  const { fxEnabled, reducedMotion } = usePerformanceTier();
  const [pulses, setPulses] = useState<Pulse[]>([]);

  useEffect(() => {
    if (!fxEnabled || reducedMotion) return;

    let nextId = 1;
    const timers: number[] = [];

    const onPointerDown = (e: PointerEvent) => {
      const id = nextId++;
      setPulses((prev) => [...prev.slice(-3), { id, x: e.clientX, y: e.clientY }]);
      const timer = window.setTimeout(() => {
        setPulses((prev) => prev.filter((p) => p.id !== id));
      }, 450);
      timers.push(timer);
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [fxEnabled, reducedMotion]);

  if (!fxEnabled || reducedMotion || pulses.length === 0) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      {pulses.map((p) => (
        <span
          key={p.id}
          className="click-pulse-ring fixed h-6 w-6 rounded-full border border-[var(--accent-primary)]"
          style={{ left: p.x, top: p.y }}
        />
      ))}
    </div>
  );
}
