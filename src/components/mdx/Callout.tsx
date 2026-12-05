import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface CalloutProps {
  tone?: 'info' | 'warning' | 'success';
  title?: string;
  children: ReactNode;
}

export function Callout({ tone = 'info', title, children }: CalloutProps) {
  const Icon =
    tone === 'warning' ? AlertTriangle : tone === 'success' ? CheckCircle2 : Info;
  const style =
    tone === 'warning'
      ? 'border-amber-400/60 bg-amber-400/10 text-amber-200'
      : tone === 'success'
        ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200'
        : 'border-[var(--accent-tertiary)]/60 bg-[var(--accent-tertiary)]/10 text-[var(--text-primary)]';

  return (
    <aside className={cn('chamfer-sm my-5 border-l-4 p-4', style)}>
      <div className="mb-1 flex items-center gap-2 font-mono text-xs font-bold tracking-wider uppercase">
        <Icon className="h-4 w-4 shrink-0" />
        <span>{title ?? tone.toUpperCase()}</span>
      </div>
      <div className="text-sm leading-relaxed text-[var(--text-primary)]/90">{children}</div>
    </aside>
  );
}
