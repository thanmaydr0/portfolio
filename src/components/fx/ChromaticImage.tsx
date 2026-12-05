'use client';

import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useFxTier } from '@/features/perf/useFxTier';

export interface ChromaticImageProps {
  children: ReactNode;
  className?: string;
}

export function ChromaticImage({ children, className }: ChromaticImageProps) {
  const { fxEnabled } = useFxTier();

  return (
    <div
      className={cn(
        'chamfer-md group relative overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]',
        className,
      )}
    >
      <div className="transition-transform duration-300 group-hover:scale-[1.02]">{children}</div>
      {fxEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-200 group-hover:opacity-35"
          style={{
            boxShadow:
              'inset 2px 0 0 var(--accent-primary), inset -2px 0 0 var(--accent-tertiary)',
          }}
        />
      )}
    </div>
  );
}
