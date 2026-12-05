'use client';

import { X } from 'lucide-react';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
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

const emptySubscribe = () => () => {};

export function Modal({
  open,
  onClose,
  title,
  telemetry,
  maxWidthClass = 'max-w-lg',
  children,
}: ModalProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn('max-h-[88dvh] w-full overflow-y-auto', maxWidthClass)}
        onClick={(e) => e.stopPropagation()}
      >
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
    </div>,
    document.body,
  );
}
