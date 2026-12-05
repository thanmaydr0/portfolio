'use client';

import { useEffect, useRef, useState } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';

type CursorMode = 'default' | 'link' | 'button' | 'text' | 'drag';

function detectMode(target: EventTarget | null): { mode: CursorMode; isInput: boolean } {
  const el = target instanceof HTMLElement ? target : null;
  if (!el) return { mode: 'default', isInput: false };

  if (el.closest('input, textarea, select, [contenteditable="true"]')) {
    return { mode: 'text', isInput: true };
  }
  if (el.closest('[data-cursor="drag"]')) {
    return { mode: 'drag', isInput: false };
  }
  if (el.closest('button, [role="button"], [data-cursor="button"]')) {
    return { mode: 'button', isInput: false };
  }
  if (el.closest('a, [data-cursor="link"]')) {
    return { mode: 'link', isInput: false };
  }
  if (el.closest('p, h1, h2, h3, h4, li, span, code, pre')) {
    return { mode: 'text', isInput: false };
  }
  return { mode: 'default', isInput: false };
}

export function CustomCursor() {
  const { effectiveTier, reducedMotion } = usePerformanceTier();
  const [finePointer, setFinePointer] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [visible, setVisible] = useState(false);
  const [overInput, setOverInput] = useState(false);

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<Array<HTMLDivElement | null>>([]);
  const posRef = useRef({ x: -100, y: -100, rx: -100, ry: -100 });
  const trailPosRef = useRef([
    { x: -100, y: -100 },
    { x: -100, y: -100 },
    { x: -100, y: -100 },
  ]);

  const enabled = finePointer && !reducedMotion && effectiveTier !== 'OFF';
  const showTrail = enabled && (effectiveTier === 'ULTRA' || effectiveTier === 'HIGH');

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    const raf = requestAnimationFrame(sync);
    mq.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      delete document.documentElement.dataset.customCursor;
      return;
    }

    document.documentElement.dataset.customCursor = overInput ? 'input' : 'active';
    return () => {
      delete document.documentElement.dataset.customCursor;
    };
  }, [enabled, overInput]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      setVisible(true);

      const detected = detectMode(e.target);
      setMode(detected.mode);
      setOverInput(detected.isInput);
    };

    const onLeave = () => setVisible(false);

    const animate = () => {
      if (!document.hidden) {
        const p = posRef.current;
        p.rx += (p.x - p.rx) * 0.22;
        p.ry += (p.y - p.ry) * 0.22;

        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
        }
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${p.rx}px, ${p.ry}px, 0) translate(-50%, -50%)`;
        }

        if (showTrail) {
          let prevX = p.rx;
          let prevY = p.ry;
          trailPosRef.current.forEach((tp, idx) => {
            tp.x += (prevX - tp.x) * (0.32 - idx * 0.06);
            tp.y += (prevY - tp.y) * (0.32 - idx * 0.06);
            const node = trailRefs.current[idx];
            if (node) {
              node.style.transform = `translate3d(${tp.x}px, ${tp.y}px, 0) translate(-50%, -50%)`;
            }
            prevX = tp.x;
            prevY = tp.y;
          });
        }
      }
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, showTrail]);

  if (!enabled || !visible || overInput) return null;

  const ringSize =
    mode === 'button'
      ? 'h-10 w-10 border-[var(--accent-primary)]'
      : mode === 'link'
        ? 'h-9 w-9 border-[var(--accent-secondary)]'
        : mode === 'drag'
          ? 'h-10 w-12 border-[var(--accent-tertiary)]'
          : mode === 'text'
            ? 'h-7 w-3 border-[var(--text-primary)]/70'
            : 'h-7 w-7 border-[var(--accent-primary)]/80';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] mix-blend-difference">
      {showTrail &&
        [0, 1, 2].map((idx) => (
          <div
            key={idx}
            ref={(el) => {
              trailRefs.current[idx] = el;
            }}
            className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]"
            style={{ opacity: 0.25 - idx * 0.07 }}
          />
        ))}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 rounded-full border transition-[width,height,border-color] duration-150 ${ringSize}`}
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)]"
      />
    </div>
  );
}
