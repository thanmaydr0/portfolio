'use client';

import { motion } from 'framer-motion';
import { useRef, type ReactNode } from 'react';
import { useReveal } from '@/hooks/useReveal';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

export interface StaggerGroupProps {
  children: ReactNode;
  staggerMs?: number;
  once?: boolean;
  className?: string;
}

export function StaggerGroup({
  children,
  staggerMs = 65,
  once = true,
  className,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { isRevealed, reducedMotion } = useReveal(ref, { once });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isRevealed ? 'visible' : 'hidden'}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reducedMotion ? 0 : staggerMs / 1000,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: MOTION_DURATIONS.normal,
            ease: MOTION_EASINGS.hud,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
