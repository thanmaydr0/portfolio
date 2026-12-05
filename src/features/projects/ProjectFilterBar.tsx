'use client';

import { RotateCcw, Search } from 'lucide-react';
import { Chip } from '@/components/ui';
import {
  DEFAULT_PROJECT_FILTERS,
  hasActiveProjectFilters,
  type ProjectFilterState,
  type ProjectSortKey,
  type ProjectTierFilter,
} from './filterProjects';
import { cn } from '@/lib/cn';

interface ProjectFilterBarProps {
  filters: ProjectFilterState;
  onChange: (next: ProjectFilterState) => void;
  facets: {
    domains: string[];
    techs: string[];
    semesters: number[];
  };
  totalCount: number;
  matchedCount: number;
}

const TIERS: ProjectTierFilter[] = ['ALL', 'FLAGSHIP', 'SECONDARY', 'ARCHIVE'];

export function ProjectFilterBar({
  filters,
  onChange,
  facets,
  totalCount,
  matchedCount,
}: ProjectFilterBarProps) {
  const active = hasActiveProjectFilters(filters);

  return (
    <div className="chamfer-md space-y-4 border border-[var(--border-subtle)] bg-[var(--bg-panel)]/90 p-4 sm:p-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Search Input (preserves native text cursor) */}
        <div className="relative flex-1 lg:max-w-md">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--accent-primary)]"
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Search missions, stack, tags..."
            aria-label="Search projects"
            className="chamfer-sm w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] py-2 pr-3 pl-9 font-mono text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)]"
          />
        </div>

        {/* Tier Segmented Buttons */}
        <div role="group" aria-label="Filter by project tier" className="flex flex-wrap gap-1.5">
          {TIERS.map((tier) => {
            const selected = filters.tier === tier;
            return (
              <button
                key={tier}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ ...filters, tier })}
                className={cn(
                  'chamfer-sm cursor-pointer px-3 py-1.5 font-mono text-[11px] tracking-wider uppercase transition-colors',
                  selected
                    ? 'bg-[var(--accent-primary)] font-bold text-[var(--accent-contrast)]'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]',
                )}
              >
                {tier}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dropdown Facets + Sort */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span>Semester</span>
          <select
            aria-label="Filter by semester"
            value={String(filters.semester)}
            onChange={(e) =>
              onChange({
                ...filters,
                semester: e.target.value === 'ALL' ? 'ALL' : Number(e.target.value),
              })
            }
            className="w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value="ALL">ALL SEMESTERS</option>
            {facets.semesters.map((s) => (
              <option key={s} value={s}>
                SEM_0{s}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span>Domain / Type</span>
          <select
            aria-label="Filter by domain"
            value={filters.domain}
            onChange={(e) => onChange({ ...filters, domain: e.target.value })}
            className="w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value="ALL">ALL DOMAINS</option>
            {facets.domains.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span>Tech Stack</span>
          <select
            aria-label="Filter by tech stack"
            value={filters.tech}
            onChange={(e) => onChange({ ...filters, tech: e.target.value })}
            className="w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value="ALL">ALL TECH</option>
            {facets.techs.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1 font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
          <span>Sort By</span>
          <select
            aria-label="Sort projects"
            value={filters.sort}
            onChange={(e) => onChange({ ...filters, sort: e.target.value as ProjectSortKey })}
            className="w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2.5 py-2 font-mono text-xs text-[var(--text-primary)]"
          >
            <option value="tier">Tier Priority</option>
            <option value="recent">Latest Push</option>
            <option value="stars">GitHub Stars</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </label>
      </div>

      {/* Quick Top Tech Chips + Telemetry Count */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {facets.techs.slice(0, 7).map((tech) => {
            const isSelected = filters.tech === tech;
            return (
              <button
                key={tech}
                type="button"
                onClick={() => onChange({ ...filters, tech: isSelected ? 'ALL' : tech })}
                className={cn(
                  'cursor-pointer border px-2 py-0.5 font-mono text-[10px] uppercase transition-colors',
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-primary)]',
                )}
              >
                {tech}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3">
          <Chip tone="info">
            {matchedCount} / {totalCount} MISSIONS
          </Chip>
          {active && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_PROJECT_FILTERS)}
              className="inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] text-[var(--accent-primary)] uppercase hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
