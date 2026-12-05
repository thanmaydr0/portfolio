import { cn } from '@/lib/cn';

export interface SectionHeaderProps {
  index: string;
  codename: string;
  subtitle: string;
  description?: string;
  className?: string;
}

export function SectionHeader({
  index,
  codename,
  subtitle,
  description,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn('mb-8 space-y-2', className)}>
      <div className="flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-[var(--accent-primary)] uppercase">
        <span>{index}</span>
        <span aria-hidden="true">{'//'}</span>
        <span>{codename}</span>
      </div>
      <h2 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
        {subtitle}
      </h2>
      {description && (
        <p className="max-w-2xl text-sm text-[var(--text-muted)] sm:text-base">{description}</p>
      )}
    </header>
  );
}
