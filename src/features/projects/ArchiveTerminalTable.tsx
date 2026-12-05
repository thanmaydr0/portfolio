'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowDown, ArrowUp, ArrowUpRight, Star } from 'lucide-react';
import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Chip } from '@/components/ui';
import { cn } from '@/lib/cn';
import type { ProjectListItem } from './filterProjects';

type TableSortCol = 'title' | 'tier' | 'semester' | 'status' | 'pushed';

interface ArchiveTerminalTableProps {
  items: ProjectListItem[];
}

export function ArchiveTerminalTable({ items }: ArchiveTerminalTableProps) {
  const router = useRouter();
  const [sortCol, setSortCol] = useState<TableSortCol>('tier');
  const [sortAsc, setSortAsc] = useState(true);
  const rowRefs = useRef<Array<HTMLTableRowElement | null>>([]);

  const toggleSort = (col: TableSortCol) => {
    if (sortCol === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortCol(col);
      setSortAsc(col === 'title' || col === 'tier');
    }
  };

  const sortedItems = useMemo(() => {
    const copy = [...items];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortCol === 'title') {
        cmp = a.frontmatter.title.localeCompare(b.frontmatter.title);
      } else if (sortCol === 'tier') {
        cmp = a.frontmatter.tier.localeCompare(b.frontmatter.tier);
      } else if (sortCol === 'semester') {
        cmp = a.frontmatter.semester - b.frontmatter.semester;
      } else if (sortCol === 'status') {
        cmp = a.frontmatter.status.localeCompare(b.frontmatter.status);
      } else {
        const pa = a.stats?.pushedAt ?? a.frontmatter.dates.updated;
        const pb = b.stats?.pushedAt ?? b.frontmatter.dates.updated;
        cmp = pa.localeCompare(pb);
      }
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [items, sortCol, sortAsc]);

  if (items.length === 0) return null;

  const handleRowKeyDown = (e: KeyboardEvent<HTMLTableRowElement>, idx: number, slug: string) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      rowRefs.current[(idx + 1) % sortedItems.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      rowRefs.current[(idx - 1 + sortedItems.length) % sortedItems.length]?.focus();
    } else if (e.key === 'Enter' && e.target === e.currentTarget) {
      e.preventDefault();
      router.push(`/projects/${slug}`);
    }
  };

  const renderSortHeader = (col: TableSortCol, label: string) => {
    const active = sortCol === col;
    return (
      <button
        type="button"
        onClick={() => toggleSort(col)}
        className={cn(
          'inline-flex cursor-pointer items-center gap-1 font-mono text-[11px] tracking-wider uppercase',
          active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
        )}
      >
        <span>{label}</span>
        {active && (sortAsc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    );
  };

  return (
    <div className="chamfer-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/80 px-4 py-2.5 font-mono text-xs">
        <span className="text-[var(--accent-primary)]">$ ls -la /archive</span>
        <span className="text-[var(--text-muted)]">{sortedItems.length} ENTRIES</span>
      </div>

      {/* Mobile Compact Terminal Rows (< md) */}
      <div className="divide-y divide-[var(--border-subtle)] md:hidden">
        {sortedItems.map(({ frontmatter: p, stats }) => (
          <div key={p.slug} className="space-y-2.5 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] text-[var(--accent-primary)] uppercase">
                  {p.codename}
                </p>
                <Link
                  href={`/projects/${p.slug}`}
                  className="text-base font-bold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                >
                  {p.title}
                </Link>
              </div>
              <Chip tone={p.tier === 'SECONDARY' ? 'secondary' : 'default'}>{p.tier}</Chip>
            </div>
            <p className="text-xs text-[var(--text-muted)]">{p.tagline}</p>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-[11px] text-[var(--text-muted)]">
              <span>
                SEM_0{p.semester} · {stats?.pushedAt ?? p.dates.updated}
              </span>
              <Link
                href={`/projects/${p.slug}`}
                className="inline-flex items-center gap-1 text-[var(--accent-primary)] uppercase hover:underline"
              >
                OPEN DOSSIER
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Sortable Terminal Table (>= md) */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-void)]/60">
              <th className="px-4 py-3">{renderSortHeader('title', 'Project / Codename')}</th>
              <th className="px-3 py-3">{renderSortHeader('tier', 'Tier')}</th>
              <th className="px-3 py-3">{renderSortHeader('semester', 'Sem')}</th>
              <th className="px-3 py-3 font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                Stack
              </th>
              <th className="px-3 py-3">{renderSortHeader('status', 'Status')}</th>
              <th className="px-3 py-3">{renderSortHeader('pushed', 'Pushed')}</th>
              <th className="px-4 py-3 text-right font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                Dossier
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] font-mono text-xs">
            {sortedItems.map(({ frontmatter: p, stats }, idx) => (
              <tr
                key={p.slug}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                tabIndex={0}
                onKeyDown={(e) => handleRowKeyDown(e, idx, p.slug)}
                className="transition-colors hover:bg-[var(--bg-elevated)]/70 focus-visible:bg-[var(--bg-elevated)]"
              >
                <td className="px-4 py-3">
                  <div className="font-sans text-sm font-semibold text-[var(--text-primary)]">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="link-scan hover:text-[var(--accent-primary)]"
                    >
                      {p.title}
                    </Link>
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)]">{p.codename}</div>
                </td>
                <td className="px-3 py-3">
                  <Chip tone={p.tier === 'SECONDARY' ? 'secondary' : 'default'}>{p.tier}</Chip>
                </td>
                <td className="px-3 py-3 text-[var(--text-muted)]">S0{p.semester}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-1">
                    {p.stack.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="border border-[var(--border-subtle)] bg-[var(--bg-void)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-3 py-3 text-[var(--text-muted)] uppercase">{p.status}</td>
                <td className="px-3 py-3 whitespace-nowrap text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1.5">
                    {stats && (
                      <span className="inline-flex items-center gap-0.5 text-[var(--accent-secondary)]">
                        <Star className="h-3 w-3" />
                        {stats.stars}
                      </span>
                    )}
                    <span>{stats?.pushedAt ?? p.dates.updated}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link
                    href={`/projects/${p.slug}`}
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] uppercase hover:underline"
                  >
                    OPEN DOSSIER
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
