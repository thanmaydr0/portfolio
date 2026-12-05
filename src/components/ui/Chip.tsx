import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ChipProps {
  children: ReactNode;
  tone?: 'default' | 'accent' | 'secondary' | 'info';
  className?: string;
}

export function Chip({ children, tone = 'default', className }: ChipProps) {
  const toneClass =
    tone === 'accent'
      ? 'border-[var(--accent-primary)]/80 bg-[var(--accent-primary)]/20 text-[var(--text-primary)]'
      : tone === 'secondary'
        ? 'border-[var(--accent-secondary)]/60 bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)]'
        : tone === 'info'
          ? 'border-[var(--accent-tertiary)]/60 bg-[var(--accent-tertiary)]/15 text-[var(--accent-tertiary)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]';

  return (
    <span
      className={cn(
        'chamfer-sm inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[11px] tracking-wider uppercase',
        toneClass,
        className,
      )}
    >
      {children}
    </span>
  );
}
