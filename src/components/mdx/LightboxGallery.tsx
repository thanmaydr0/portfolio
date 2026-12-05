/* eslint-disable @next/next/no-img-element */
'use client';

import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui';

export interface GalleryImage {
  src: string;
  avif?: string;
  alt: string;
  blurDataUrl?: string;
}

export function LightboxGallery({ items }: { items: GalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((idx) => (idx === null ? null : (idx + 1) % items.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((idx) =>
          idx === null ? null : (idx - 1 + items.length) % items.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, items.length]);

  if (items.length === 0) return null;
  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="my-6 space-y-3">
      <p className="font-mono text-xs tracking-wider text-[var(--accent-primary)] uppercase">
        VISUAL_EVIDENCE // GALLERY ({items.length})
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {items.map((img, idx) => (
          <button
            key={img.src}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="chamfer-sm group relative cursor-pointer overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)] text-left hover:border-[var(--accent-primary)]"
          >
            <picture>
              {img.avif && <source srcSet={img.avif} type="image/avif" />}
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="aspect-[4/3] w-full object-contain p-2 transition-transform duration-300 group-hover:scale-[1.02]"
                style={
                  img.blurDataUrl
                    ? { backgroundImage: `url("${img.blurDataUrl}")`, backgroundSize: 'cover' }
                    : undefined
                }
              />
            </picture>
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 bg-[var(--bg-void)]/85 px-2 py-1 font-mono text-[10px] text-[var(--text-primary)] uppercase">
              <Maximize2 className="h-3 w-3 text-[var(--accent-primary)]" />
              INSPECT
            </span>
          </button>
        ))}
      </div>

      <Modal
        open={activeItem !== null}
        onClose={() => setActiveIndex(null)}
        title={`ASSET_0${(activeIndex ?? 0) + 1}`}
        telemetry={`${(activeIndex ?? 0) + 1} / ${items.length}`}
        maxWidthClass="max-w-3xl"
      >
        {activeItem && (
          <div className="space-y-3">
            <img
              src={activeItem.src}
              alt={activeItem.alt}
              className="max-h-[65dvh] w-full bg-[var(--bg-void)] object-contain"
            />
            <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--text-muted)]">
              <span>{activeItem.alt}</span>
              {items.length > 1 && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setActiveIndex((idx) =>
                        idx === null ? 0 : (idx - 1 + items.length) % items.length,
                      )
                    }
                    className="cursor-pointer border border-[var(--border-subtle)] p-1.5 hover:border-[var(--accent-primary)]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() =>
                      setActiveIndex((idx) => (idx === null ? 0 : (idx + 1) % items.length))
                    }
                    className="cursor-pointer border border-[var(--border-subtle)] p-1.5 hover:border-[var(--accent-primary)]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
