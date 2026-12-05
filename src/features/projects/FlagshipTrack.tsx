'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { cn } from '@/lib/cn';
import { FlagshipCard } from './FlagshipCard';
import type { ProjectListItem } from './filterProjects';

interface FlagshipTrackProps {
  items: ProjectListItem[];
  enablePinnedHorizontal?: boolean;
}

export function FlagshipTrack({ items, enablePinnedHorizontal = false }: FlagshipTrackProps) {
  const { effectiveTier, reducedMotion } = usePerformanceTier();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [scrollPct, setScrollPct] = useState(0);

  const useHorizontalPin =
    enablePinnedHorizontal &&
    items.length >= 3 &&
    !reducedMotion &&
    effectiveTier !== 'LOW' &&
    effectiveTier !== 'OFF';

  useEffect(() => {
    if (!useHorizontalPin) return;
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const getDist = () => Math.max(0, track.scrollWidth - wrapper.clientWidth);
      if (getDist() <= 0) return;

      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          start: 'top 14%',
          end: () => `+=${getDist() + 180}`,
          pin: wrapper,
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) => setScrollPct(Math.round(self.progress * 100)),
        },
      });

      return () => {
        tween.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, [useHorizontalPin, items.length]);

  const handleArrowNav = (index: number, direction: 'prev' | 'next') => {
    const nextIdx =
      direction === 'next'
        ? (index + 1) % items.length
        : (index - 1 + items.length) % items.length;
    cardRefs.current[nextIdx]?.focus();
  };

  if (items.length === 0) return null;

  return (
    /* Permanent outer boundary isolates GSAP .pin-spacer DOM wrapping from React reconciliation */
    <div>
      <div ref={wrapperRef} className="space-y-4 overflow-hidden">
        {useHorizontalPin && (
          <div className="hidden items-center justify-between font-mono text-[11px] text-[var(--text-muted)] uppercase lg:flex">
            <span className="text-[var(--accent-primary)]">
              FLAGSHIP_MISSIONS // HORIZONTAL_RAIL ({items.length})
            </span>
            <span>RAIL_SYNC {scrollPct}% · ARROW KEYS TO NAVIGATE</span>
          </div>
        )}

        <motion.div
          ref={trackRef}
          layout={!useHorizontalPin && !reducedMotion}
          className={cn(
            useHorizontalPin
              ? 'grid gap-6 md:grid-cols-2 lg:flex lg:flex-nowrap lg:gap-6'
              : 'grid gap-6 md:grid-cols-2 xl:grid-cols-3',
          )}
        >
          {items.map((item, idx) => (
            <FlagshipCard
              key={item.frontmatter.slug}
              item={item}
              index={idx}
              onArrowNav={handleArrowNav}
              cardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={useHorizontalPin ? 'lg:w-[430px] lg:shrink-0' : undefined}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
