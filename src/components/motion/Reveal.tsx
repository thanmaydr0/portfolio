'use client';

import { motion } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

export interface RevealProps {
  children: ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
  delay?: number;
  distance?: number;
  once?: boolean;
  className?: string;
}

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  distance = 20,
  once = true,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { isRevealed, reducedMotion } = useReveal(ref, { once });

  const offset = reducedMotion || direction === 'fade'
    ? { x: 0, y: 0 }
    : direction === 'up'
      ? { x: 0, y: distance }
      : direction === 'down'
        ? { x: 0, y: -distance }
        : direction === 'left'
          ? { x: distance, y: 0 }
          : { x: -distance, y: 0 };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      animate={
        isRevealed
          ? { opacity: 1, x: 0, y: 0 }
          : { opacity: 0, x: offset.x, y: offset.y }
      }
      transition={{
        duration: reducedMotion ? MOTION_DURATIONS.fast : MOTION_DURATIONS.normal,
        delay: reducedMotion ? 0 : delay,
        ease: MOTION_EASINGS.hud,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
