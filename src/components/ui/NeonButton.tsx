'use client';

import { useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { useFxTier } from '@/features/perf/useFxTier';

export interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
  children: ReactNode;
}

export function NeonButton({
  variant = 'primary',
  size = 'md',
  magnetic = false,
  className,
  children,
  onMouseMove,
  onMouseLeave,
  ...props
}: NeonButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const { fxEnabled } = useFxTier();

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (magnetic && fxEnabled && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      setOffset({ x: dx, y: dy });
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (offset.x !== 0 || offset.y !== 0) setOffset({ x: 0, y: 0 });
    onMouseLeave?.(e);
  };

  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-1.5 text-xs'
      : size === 'lg'
        ? 'px-6 py-3 text-sm'
        : 'px-4.5 py-2.5 text-xs';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-bold hover:shadow-[var(--glow-primary)]'
      : variant === 'danger'
        ? 'border border-[var(--danger)] text-[var(--danger)] bg-transparent hover:bg-[var(--danger)]/15'
        : 'border border-[var(--border-accent)] text-[var(--text-primary)] bg-[var(--bg-elevated)]/60 hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]';

  return (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        magnetic && fxEnabled
          ? { transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)` }
          : undefined
      }
      className={cn(
        'chamfer-sm glitch-hover relative inline-flex cursor-pointer items-center justify-center gap-2 font-mono tracking-wider uppercase transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        sizeClass,
        variantClass,
        className,
      )}
      {...props}
    >
      <span className="glitch-layer inline-flex items-center gap-2">{children}</span>
    </button>
  );
}
