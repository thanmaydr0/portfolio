'use client';

import { motion } from 'framer-motion';
import { useRef } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

export function CyberAvatarSvg({ alias }: { alias: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isRevealed } = useReveal(ref, { once: true });
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const animateScan = !reducedMotion && fxEnabled;

  return (
    <div
      ref={ref}
      className="relative aspect-square w-24 shrink-0 overflow-hidden border border-[var(--border-accent)] bg-[var(--bg-void)] sm:w-28"
    >
      {/* Glitch scan-in CRT sweep on reveal */}
      {animateScan && (
        <motion.div
          aria-hidden="true"
          initial={{ y: '-100%', opacity: 0.9 }}
          animate={isRevealed ? { y: '115%', opacity: 0 } : { y: '-100%', opacity: 0.9 }}
          transition={{ duration: MOTION_DURATIONS.cinematic, ease: MOTION_EASINGS.hud }}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-6 bg-gradient-to-b from-transparent via-[var(--accent-primary)]/70 to-transparent"
        />
      )}

      {/* Chromatic ghost slice that settles into alignment */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 120 120"
        className="h-full w-full"
        initial={animateScan ? { opacity: 0.35, x: -3 } : false}
        animate={isRevealed || !animateScan ? { opacity: 1, x: 0 } : { opacity: 0.35, x: -3 }}
        transition={{ duration: MOTION_DURATIONS.slow, ease: MOTION_EASINGS.hud }}
      >
        <defs>
          <linearGradient id="cyberVisor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.95" />
            <stop offset="55%" stopColor="var(--accent-secondary)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--accent-tertiary)" stopOpacity="0.9" />
          </linearGradient>
          <pattern id="avatarGrid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke="var(--accent-primary)"
              strokeOpacity="0.14"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>

        <rect width="120" height="120" fill="url(#avatarGrid)" />
        {/* Targeting reticles */}
        <path
          d="M8 20 V8 H20 M100 8 H112 V20 M8 100 V112 H20 M100 112 H112 V100"
          fill="none"
          stroke="var(--accent-primary)"
          strokeWidth="1.5"
          strokeOpacity="0.7"
        />
        {/* Shoulders & Armored Collar */}
        <path
          d="M16 118 L28 88 L44 82 H76 L92 88 L104 118 Z"
          fill="var(--bg-elevated)"
          stroke="var(--accent-primary)"
          strokeOpacity="0.6"
          strokeWidth="1.4"
        />
        <path
          d="M36 86 L46 98 H74 L84 86"
          fill="none"
          stroke="var(--accent-tertiary)"
          strokeOpacity="0.7"
          strokeWidth="1.2"
        />
        {/* Head Silhouette */}
        <path
          d="M38 42 C38 25 82 25 82 42 L84 62 C84 74 72 84 60 84 C48 84 36 74 36 62 Z"
          fill="#10131e"
          stroke="var(--text-primary)"
          strokeOpacity="0.45"
          strokeWidth="1.3"
        />
        {/* Cyber Hair / Crest */}
        <path
          d="M35 44 L40 24 L56 28 L66 19 L82 29 L85 44 L78 36 L60 34 L42 38 Z"
          fill="var(--accent-primary)"
          fillOpacity="0.28"
          stroke="var(--accent-primary)"
          strokeWidth="1.1"
        />
        {/* Akira / Cybernetic Optics Visor */}
        <polygon
          points="36,48 84,48 80,60 66,60 60,56 54,60 40,60"
          fill="url(#cyberVisor)"
        />
        <line
          x1="41"
          y1="53"
          x2="79"
          y2="53"
          stroke="#05060a"
          strokeWidth="1.1"
          strokeOpacity="0.65"
        />
        {/* Neural Temple Ports */}
        <circle cx="35" cy="54" r="2.2" fill="var(--accent-tertiary)" />
        <circle cx="85" cy="54" r="2.2" fill="var(--accent-tertiary)" />
        <text
          x="60"
          y="110"
          textAnchor="middle"
          fill="var(--text-muted)"
          fontSize="7"
          fontFamily="monospace"
          letterSpacing="1.6"
        >
          {alias}
        </text>
      </motion.svg>

      <span className="sr-only">Stylized cyberpunk vector avatar for {alias}</span>
    </div>
  );
}
