'use client';

import { cn } from '@/lib/cn';

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  className?: string;
}

export function Toggle({ checked, onChange, label, className }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex cursor-pointer items-center gap-2.5 font-mono text-xs tracking-wider uppercase',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative inline-flex h-5 w-10 items-center border transition-colors',
          checked
            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/25'
            : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]',
        )}
      >
        <span
          className={cn(
            'block h-3 w-3 transition-transform',
            checked
              ? 'translate-x-5.5 bg-[var(--accent-primary)]'
              : 'translate-x-1 bg-[var(--text-muted)]',
          )}
        />
      </span>
      <span className="text-[var(--text-primary)]">{label}</span>
    </button>
  );
}
