'use client';

import { useId, useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
}

export function Tooltip({ content, children, className }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="chamfer-sm pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 -translate-x-1/2 border border-[var(--border-accent)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-[11px] whitespace-nowrap text-[var(--text-primary)] shadow-lg"
        >
          {content}
        </span>
      )}
    </span>
  );
}
