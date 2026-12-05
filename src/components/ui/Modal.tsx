'use client';

import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { HudPanel } from './HudPanel';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  telemetry?: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, telemetry, children }: ModalProps) {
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
      <div className="w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <HudPanel title={title} telemetry={telemetry} glow>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-3.5 right-4 cursor-pointer p-1 text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
          {children}
        </HudPanel>
      </div>
    </div>
  );
}
