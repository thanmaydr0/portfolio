'use client';

import { create } from 'zustand';

export interface ActiveSectionMeta {
  id: string;
  index: string;
  codename: string;
  subtitle: string;
}

interface ScrollState {
  scrollY: number;
  progress: number;
  velocity: number;
  direction: 1 | -1 | 0;
  activeSection: ActiveSectionMeta;
  setScrollMetrics: (metrics: {
    scrollY: number;
    progress: number;
    velocity: number;
    direction: 1 | -1 | 0;
  }) => void;
  setActiveSection: (section: ActiveSectionMeta) => void;
}

const DEFAULT_SECTION: ActiveSectionMeta = {
  id: 'hero',
  index: '00',
  codename: 'BOOT_SEQ',
  subtitle: 'Home',
};

export const useScrollStore = create<ScrollState>((set) => ({
  scrollY: 0,
  progress: 0,
  velocity: 0,
  direction: 0,
  activeSection: DEFAULT_SECTION,
  setScrollMetrics: (metrics) => set(metrics),
  setActiveSection: (activeSection) => set({ activeSection }),
}));
