import { describe, expect, it } from 'vitest';
import { loadProjectListItems } from '@/content/loaders';
import {
  DEFAULT_PROJECT_FILTERS,
  extractFilterFacets,
  filterAndSortProjects,
  hasActiveProjectFilters,
} from '@/features/projects/filterProjects';

describe('Mission Database filtering & sorting', () => {
  const items = loadProjectListItems();

  it('extracts domain, tech, and semester facets from all 24 projects', () => {
    const facets = extractFilterFacets(items);
    expect(facets.semesters).toEqual([4, 5]);
    expect(facets.domains).toContain('Full-Stack');
    expect(facets.domains).toContain('AI/ML');
    expect(facets.techs.length).toBeGreaterThan(10);
  });

  it('filters by tier, semester, tech, and query accurately', () => {
    const flagships = filterAndSortProjects(items, {
      ...DEFAULT_PROJECT_FILTERS,
      tier: 'FLAGSHIP',
    });
    expect(flagships.length).toBe(6);

    const sem4 = filterAndSortProjects(items, {
      ...DEFAULT_PROJECT_FILTERS,
      semester: 4,
    });
    expect(sem4.every((i) => i.frontmatter.semester === 4)).toBe(true);

    const search = filterAndSortProjects(items, {
      ...DEFAULT_PROJECT_FILTERS,
      query: 'elevenlabs',
    });
    expect(search.some((i) => i.frontmatter.slug === 'soundask')).toBe(true);
    expect(hasActiveProjectFilters({ ...DEFAULT_PROJECT_FILTERS, query: 'x' })).toBe(true);
  });

  it('sorts by title alphabetically when requested', () => {
    const sorted = filterAndSortProjects(items, {
      ...DEFAULT_PROJECT_FILTERS,
      sort: 'title',
    });
    const titles = sorted.map((s) => s.frontmatter.title);
    const expected = [...titles].sort((a, b) => a.localeCompare(b));
    expect(titles).toEqual(expected);
  });
});
