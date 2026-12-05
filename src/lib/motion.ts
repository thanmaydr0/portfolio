export const MOTION_DURATIONS = {
  instant: 0.08,
  fast: 0.16,
  normal: 0.28,
  slow: 0.48,
  cinematic: 0.85,
} as const;

export const MOTION_EASINGS = {
  snap: [0.22, 1, 0.36, 1] as const,
  hud: [0.16, 1, 0.3, 1] as const,
  exit: [0.4, 0, 1, 1] as const,
  linear: [0, 0, 1, 1] as const,
};

export const MOTION_SPRINGS = {
  snappy: { type: 'spring' as const, stiffness: 420, damping: 32, mass: 0.8 },
  hud: { type: 'spring' as const, stiffness: 280, damping: 26, mass: 0.9 },
  magnetic: { type: 'spring' as const, stiffness: 350, damping: 22, mass: 0.5 },
  gentle: { type: 'spring' as const, stiffness: 180, damping: 24, mass: 1 },
};
