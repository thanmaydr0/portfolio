import { cn } from '@/lib/cn';

export interface DataReadoutProps {
  label: string;
  value: string;
  accent?: boolean;
  className?: string;
}

export function DataReadout({ label, value, accent = false, className }: DataReadoutProps) {
  return (
    <div
      className={cn(
        'border-l-2 border-[var(--border-accent)] bg-[var(--bg-elevated)]/60 px-3 py-2 font-mono',
        className,
      )}
    >
      <div className="text-[10px] tracking-[0.18em] text-[var(--text-muted)] uppercase">
        {label}
      </div>
      <div
        className={cn(
          'mt-0.5 text-sm font-semibold',
          accent ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]',
        )}
      >
        {value}
      </div>
    </div>
  );
}
