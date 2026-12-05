'use client';

import { useEffect, useRef } from 'react';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { CITY_PALETTES } from '@/components/three/themeColors';
import { useThemeStore } from '@/features/theme/ThemeProvider';

const CHARS = '01AKIRADRNEONTOKYO89#$%/*';

export function MatrixRainBox() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const theme = useThemeStore((s) => s.theme);
  const accentRef = useRef(CITY_PALETTES[theme].primary);

  useEffect(() => {
    accentRef.current = CITY_PALETTES[theme].primary;
  }, [theme]);

  useEffect(() => {
    if (reducedMotion || !fxEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 560;
    const height = 140;
    canvas.width = width;
    canvas.height = height;
    const cols = Math.floor(width / 14);
    const drops = Array.from({ length: cols }, () => Math.floor(Math.random() * 12));
    let rafId = 0;
    let lastDraw = 0;

    const tick = (now: number) => {
      if (!document.hidden && now - lastDraw > 55) {
        lastDraw = now;
        ctx.fillStyle = 'rgba(5, 6, 10, 0.22)';
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = accentRef.current;
        ctx.font = '12px monospace';

        for (let i = 0; i < drops.length; i++) {
          const ch = CHARS[Math.floor(Math.random() * CHARS.length)] ?? '0';
          const y = (drops[i] ?? 0) * 14;
          ctx.fillText(ch, i * 14, y);
          drops[i] = y > height && Math.random() > 0.9 ? 0 : (drops[i] ?? 0) + 1;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, fxEnabled]);

  if (reducedMotion || !fxEnabled) {
    return (
      <div className="my-1 border border-[var(--border-accent)] bg-[var(--bg-void)] px-3 py-2 font-mono text-xs text-[var(--accent-primary)]">
        [MATRIX_STATIC_FALLBACK // 01001011 AKIRA//DR DIGITAL STREAM ACTIVE]
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="my-1.5 h-32 w-full max-w-[560px] border border-[var(--border-subtle)] bg-[var(--bg-void)]"
    />
  );
}
