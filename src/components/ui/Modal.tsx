'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { HudPanel } from './HudPanel';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  telemetry?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  telemetry,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className={cn('w-full', maxWidthClass)} onClick={(e) => e.stopPropagation()}>
        <HudPanel
          title={title}
          telemetry={telemetry}
          glow
          headerAction={
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="cursor-pointer p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            >
              <X className="h-4 w-4" />
            </button>
          }
        >
          {children}
        </HudPanel>
      </div>
    </div>
  );
}
