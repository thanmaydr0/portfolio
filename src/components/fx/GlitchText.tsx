'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useFxTier } from '@/features/perf/useFxTier';

export interface GlitchTextProps {
  children: ReactNode;
  text?: string;
  className?: string;
}

/**
 * Non-strobing chromatic text wrapper.
 * Uses a gentle <= 1.25Hz CSS offset on hover when FX are enabled.
 */
export function GlitchText({ children, text, className }: GlitchTextProps) {
  const { fxEnabled } = useFxTier();
  const label = text ?? (typeof children === 'string' ? children : undefined);

  return (
    <span className={cn('glitch-hover relative inline-block', className)}>
      <span className="relative z-10">{children}</span>
      {fxEnabled && label && (
        <span
          aria-hidden="true"
          className="glitch-layer pointer-events-none absolute inset-0 text-[var(--accent-primary)] opacity-40 select-none"
        >
          {label}
        </span>
      )}
    </span>
  );
}
