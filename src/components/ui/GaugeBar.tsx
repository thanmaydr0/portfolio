import { cn } from '@/lib/cn';

export interface GaugeBarProps {
  label: string;
  value: number; // 0 to 100
  statusText?: string;
  className?: string;
}

export function GaugeBar({ label, value, statusText, className }: GaugeBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between font-mono text-xs tracking-wider uppercase">
        <span className="text-[var(--text-primary)]">{label}</span>
        <span className="text-[var(--accent-primary)]">{statusText ?? `${clamped}%`}</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="h-2 w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
      >
        <div
          className="h-full bg-[var(--accent-primary)] transition-[width] duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
