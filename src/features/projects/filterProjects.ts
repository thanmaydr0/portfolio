import type { ProjectFrontmatter } from '@/content/schemas';

export interface RepoStatSnapshot {
  fullName: string;
  stars: number;
  forks: number;
  pushedAt: string;
  primaryLanguage: string | null;
}

export interface ProjectListItem {
  frontmatter: ProjectFrontmatter;
  stats: RepoStatSnapshot | null;
}

export type ProjectTierFilter = 'ALL' | 'FLAGSHIP' | 'SECONDARY' | 'ARCHIVE';
export type ProjectSortKey = 'tier' | 'recent' | 'stars' | 'title';

export interface ProjectFilterState {
  query: string;
  tier: ProjectTierFilter;
  semester: number | 'ALL';
  domain: string;
  tech: string;
  sort: ProjectSortKey;
}

export const DEFAULT_PROJECT_FILTERS: ProjectFilterState = {
  query: '',
  tier: 'ALL',
  semester: 'ALL',
  domain: 'ALL',
  tech: 'ALL',
  sort: 'tier',
};

const TIER_RANK: Record<ProjectFrontmatter['tier'], number> = {
  FLAGSHIP: 0,
  SECONDARY: 1,
  ARCHIVE: 2,
};

export function hasActiveProjectFilters(filters: ProjectFilterState): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.tier !== 'ALL' ||
    filters.semester !== 'ALL' ||
    filters.domain !== 'ALL' ||
    filters.tech !== 'ALL'
  );
}

export function extractFilterFacets(items: ProjectListItem[]): {
  domains: string[];
  techs: string[];
  semesters: number[];
} {
  const domainSet = new Set<string>();
  const techCounts = new Map<string, number>();
  const semSet = new Set<number>();

  for (const { frontmatter } of items) {
    semSet.add(frontmatter.semester);
    for (const d of frontmatter.domains) domainSet.add(d);
    for (const t of frontmatter.stack) {
      techCounts.set(t, (techCounts.get(t) ?? 0) + 1);
    }
  }

  const techs = Array.from(techCounts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);

  return {
    domains: Array.from(domainSet).sort((a, b) => a.localeCompare(b)),
    techs,
    semesters: Array.from(semSet).sort((a, b) => a - b),
  };
}

export function filterAndSortProjects(
  items: ProjectListItem[],
  filters: ProjectFilterState,
): ProjectListItem[] {
  const q = filters.query.trim().toLowerCase();

  const filtered = items.filter(({ frontmatter }) => {
    if (filters.tier !== 'ALL' && frontmatter.tier !== filters.tier) return false;
    if (filters.semester !== 'ALL' && frontmatter.semester !== filters.semester) return false;
    if (filters.domain !== 'ALL' && !frontmatter.domains.includes(filters.domain)) return false;
    if (filters.tech !== 'ALL' && !frontmatter.stack.includes(filters.tech)) return false;

    if (q) {
      const haystack = [
        frontmatter.title,
        frontmatter.codename,
        frontmatter.tagline,
        frontmatter.summary,
        ...frontmatter.stack,
        ...frontmatter.tags,
        ...frontmatter.domains,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  return filtered.sort((a, b) => {
    if (filters.sort === 'title') {
      return a.frontmatter.title.localeCompare(b.frontmatter.title);
    }
    if (filters.sort === 'stars') {
      const diff = (b.stats?.stars ?? 0) - (a.stats?.stars ?? 0);
      if (diff !== 0) return diff;
      return b.frontmatter.dates.updated.localeCompare(a.frontmatter.dates.updated);
    }
    if (filters.sort === 'recent') {
      return b.frontmatter.dates.updated.localeCompare(a.frontmatter.dates.updated);
    }

    // Default 'tier': FLAGSHIP -> SECONDARY -> ARCHIVE, then recent update
    const tierDiff = TIER_RANK[a.frontmatter.tier] - TIER_RANK[b.frontmatter.tier];
    if (tierDiff !== 0) return tierDiff;
    return b.frontmatter.dates.updated.localeCompare(a.frontmatter.dates.updated);
  });
}
