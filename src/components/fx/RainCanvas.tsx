'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';
import { useFxTier } from '@/features/perf/useFxTier';
import { CITY_PALETTES } from '@/components/three/themeColors';
import { useThemeStore } from '@/features/theme/ThemeProvider';

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

export function RainCanvas({
  className,
  allowOnLow = false,
}: {
  className?: string;
  allowOnLow?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { effectiveTier } = useFxTier();
  const theme = useThemeStore((s) => s.theme);
  const accentRef = useRef(CITY_PALETTES[theme].primary);

  useEffect(() => {
    accentRef.current = CITY_PALETTES[theme].primary;
  }, [theme]);

  const active =
    effectiveTier !== 'OFF' && (allowOnLow || effectiveTier !== 'LOW');

  useEffect(() => {
    if (!active) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;

    const dropCount =
      effectiveTier === 'ULTRA' ? 70 : effectiveTier === 'LOW' ? 28 : 40;
    const drops: Drop[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width));
      canvas.height = Math.max(1, Math.floor(height));

      drops.length = 0;
      for (let i = 0; i < dropCount; i++) {
        drops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: 10 + Math.random() * 18,
          speed: 3 + Math.random() * 4,
        });
      }
    };

    const observer = new IntersectionObserver((entries) => {
      isVisible = entries.some((e) => e.isIntersecting);
    });
    observer.observe(canvas);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      if (isVisible && !document.hidden) {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = accentRef.current;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const d of drops) {
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x, d.y + d.len);
          d.y += d.speed;
          if (d.y > height) {
            d.y = -d.len;
            d.x = Math.random() * width;
          }
        }
        ctx.stroke();
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer.disconnect();
    };
  }, [active, effectiveTier]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn('pointer-events-none block h-full w-full', className)}
    />
  );
}
