'use client';

import { useMemo, useState } from 'react';
import { HudPanel, NeonButton } from '@/components/ui';
import {
  DEFAULT_PROJECT_FILTERS,
  extractFilterFacets,
  filterAndSortProjects,
  hasActiveProjectFilters,
  type ProjectFilterState,
  type ProjectListItem,
} from './filterProjects';
import { ProjectFilterBar } from './ProjectFilterBar';
import { FlagshipTrack } from './FlagshipTrack';
import { ArchiveTerminalTable } from './ArchiveTerminalTable';

interface MissionDatabaseProps {
  items: ProjectListItem[];
  enablePinnedHorizontal?: boolean;
}

export function MissionDatabase({
  items,
  enablePinnedHorizontal = false,
}: MissionDatabaseProps) {
  const [filters, setFilters] = useState<ProjectFilterState>(DEFAULT_PROJECT_FILTERS);
  const facets = useMemo(() => extractFilterFacets(items), [items]);
  const filtered = useMemo(() => filterAndSortProjects(items, filters), [items, filters]);
  const isFiltered = hasActiveProjectFilters(filters);

  const flagships = useMemo(
    () => filtered.filter((item) => item.frontmatter.tier === 'FLAGSHIP'),
    [filtered],
  );
  const archiveItems = useMemo(
    () => filtered.filter((item) => item.frontmatter.tier !== 'FLAGSHIP'),
    [filtered],
  );

  return (
    <div className="space-y-8">
      <ProjectFilterBar
        filters={filters}
        onChange={setFilters}
        facets={facets}
        totalCount={items.length}
        matchedCount={filtered.length}
      />

      {filtered.length === 0 ? (
        <HudPanel title="DB // ZERO_MATCHES" telemetry="TRY_BROADENING_QUERY">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-sm text-[var(--text-muted)]">
              No projects match the active filter combination.
            </p>
            <NeonButton size="sm" onClick={() => setFilters(DEFAULT_PROJECT_FILTERS)}>
              Reset Filters
            </NeonButton>
          </div>
        </HudPanel>
      ) : (
        <div className="space-y-10">
          {flagships.length > 0 && (
            <FlagshipTrack
              items={flagships}
              enablePinnedHorizontal={enablePinnedHorizontal && !isFiltered}
            />
          )}

          {archiveItems.length > 0 && <ArchiveTerminalTable items={archiveItems} />}
        </div>
      )}
    </div>
  );
}
