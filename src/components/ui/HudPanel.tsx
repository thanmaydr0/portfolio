import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface HudPanelProps {
  children: ReactNode;
  className?: string;
  telemetry?: string;
  title?: string;
  chamfer?: 'sm' | 'md' | 'lg';
  glow?: boolean;
}

export function HudPanel({
  children,
  className,
  telemetry,
  title,
  chamfer = 'md',
  glow = false,
}: HudPanelProps) {
  const chamferClass =
    chamfer === 'sm' ? 'chamfer-sm' : chamfer === 'lg' ? 'chamfer-lg' : 'chamfer-md';

  return (
    <div
      className={cn(
        'relative border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 p-5 transition-colors',
        chamferClass,
        glow && 'border-[var(--border-accent)] shadow-[var(--glow-primary)]',
        className,
      )}
    >
      {/* HUD corner brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--accent-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--accent-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--accent-primary)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-[var(--accent-primary)]"
      />

      {(title || telemetry) && (
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-2.5 font-mono text-xs tracking-wider uppercase">
          <span className="text-[var(--accent-primary)]">{title ?? 'SYS//PANEL'}</span>
          {telemetry && <span className="text-[var(--text-muted)]">{telemetry}</span>}
        </div>
      )}

      {children}
    </div>
  );
}
