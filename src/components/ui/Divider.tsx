import { cn } from '@/lib/cn';

export interface DividerProps {
  label?: string;
  className?: string;
}

export function Divider({ label, className }: DividerProps) {
  return (
    <div className={cn('my-6 flex items-center gap-3', className)} role="separator">
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
      {label && (
        <span className="font-mono text-[10px] tracking-[0.2em] text-[var(--text-muted)] uppercase">
          {label}
        </span>
      )}
      <div className="h-px flex-1 bg-[var(--border-subtle)]" />
    </div>
  );
}
