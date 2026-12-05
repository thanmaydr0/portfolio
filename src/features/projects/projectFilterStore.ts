'use client';

import { create } from 'zustand';
import {
  DEFAULT_PROJECT_FILTERS,
  type ProjectFilterState,
} from './filterProjects';

interface ProjectFilterStoreState {
  filters: ProjectFilterState;
  skillSourceLabel: string | null;
  setFilters: (next: ProjectFilterState) => void;
  applySkillFilter: (partial: Partial<ProjectFilterState>, skillLabel: string) => void;
  resetFilters: () => void;
}

export const useProjectFilterStore = create<ProjectFilterStoreState>((set) => ({
  filters: DEFAULT_PROJECT_FILTERS,
  skillSourceLabel: null,
  setFilters: (next) => set({ filters: next, skillSourceLabel: null }),
  applySkillFilter: (partial, skillLabel) =>
    set({
      filters: {
        ...DEFAULT_PROJECT_FILTERS,
        ...partial,
      },
      skillSourceLabel: skillLabel,
    }),
  resetFilters: () =>
    set({ filters: DEFAULT_PROJECT_FILTERS, skillSourceLabel: null }),
}));
