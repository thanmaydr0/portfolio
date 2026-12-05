'use client';

import { useEffect, useState } from 'react';
import { RainCanvas } from '@/components/fx';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { CITY_PALETTES } from './themeColors';

export interface HeroFallbackProps {
  mode: 'low' | 'off';
}

/**
 * Art-directed 2D megacity fallback.
 * - `off` / reduced-motion: static layered skyline silhouette & horizon glow.
 * - `low`: subtle pointer parallax skyline layers + lightweight RainCanvas.
 */
export function HeroFallback({ mode }: HeroFallbackProps) {
  const theme = useThemeStore((s) => s.theme);
  const palette = CITY_PALETTES[theme];
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (mode !== 'low') return;
    if (typeof window === 'undefined' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setOffset({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mode]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 90% 60% at 62% 72%, ${palette.skyHorizon} 0%, ${palette.skyTop} 72%)`,
      }}
    >
      {/* Horizon glow band */}
      <div
        className="absolute inset-x-0 bottom-[16%] h-44 opacity-55 blur-3xl"
        style={{
          background: `linear-gradient(90deg, transparent 5%, ${palette.primary}, ${palette.secondary}, transparent 95%)`,
        }}
      />

      {/* Far skyline silhouette layer */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-[14%] h-[46%] w-full opacity-75 transition-transform duration-300 ease-out"
        style={
          mode === 'low'
            ? { transform: `translate3d(${(offset.x * -8).toFixed(1)}px, ${(offset.y * -4).toFixed(1)}px, 0)` }
            : undefined
        }
      >
        <path
          d="M0,420 L0,210 L55,210 L55,140 L110,140 L110,235 L165,235 L165,95 L235,95 L235,205 L290,205 L290,155 L355,155 L355,65 L425,65 L425,190 L500,190 L500,120 L570,120 L570,245 L645,245 L645,145 L710,145 L710,260 L795,260 L795,110 L870,110 L870,185 L945,185 L945,78 L1020,78 L1020,175 L1090,175 L1090,130 L1160,130 L1160,220 L1235,220 L1235,92 L1315,92 L1315,180 L1380,180 L1380,140 L1440,140 L1440,420 Z"
          fill="#0d101b"
          stroke={palette.primary}
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />
      </svg>

      {/* Near skyline silhouette layer with neon roof accents */}
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[36%] w-full opacity-95 transition-transform duration-200 ease-out"
        style={
          mode === 'low'
            ? { transform: `translate3d(${(offset.x * -18).toFixed(1)}px, ${(offset.y * -8).toFixed(1)}px, 0)` }
            : undefined
        }
      >
        <path
          d="M0,360 L0,150 L75,150 L75,90 L145,90 L145,215 L205,215 L205,120 L275,120 L275,265 L370,265 L370,175 L435,175 L435,280 L540,280 L540,210 L620,210 L620,295 L830,295 L830,200 L900,200 L900,135 L975,135 L975,250 L1060,250 L1060,105 L1145,105 L1145,220 L1225,220 L1225,145 L1305,145 L1305,85 L1385,85 L1385,190 L1440,190 L1440,360 Z"
          fill="#05060a"
        />
        <rect x="75" y="88" width="70" height="3" fill={palette.primary} opacity="0.85" />
        <rect x="205" y="118" width="70" height="2.5" fill={palette.secondary} opacity="0.75" />
        <rect x="1060" y="103" width="85" height="3" fill={palette.primary} opacity="0.85" />
        <rect x="1305" y="83" width="80" height="3" fill={palette.tertiary} opacity="0.75" />
      </svg>

      {/* Wet road horizon perspective line */}
      <div
        className="absolute inset-x-0 bottom-0 h-[18%] opacity-30"
        style={{
          backgroundImage: `linear-gradient(to right, ${palette.primary} 1px, transparent 1px), linear-gradient(to bottom, ${palette.secondary} 1px, transparent 1px)`,
          backgroundSize: '42px 24px',
          transform: 'perspective(320px) rotateX(64deg)',
          transformOrigin: 'bottom',
        }}
      />

      {mode === 'low' && <RainCanvas allowOnLow className="absolute inset-0 opacity-65" />}
    </div>
  );
}
