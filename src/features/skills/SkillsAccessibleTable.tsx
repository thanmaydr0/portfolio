'use client';

import { Filter } from 'lucide-react';
import { Chip } from '@/components/ui';
import { SKILL_CLUSTERS, type SkillClusterId, type SkillGraphNode } from './buildSkillGraph';

interface SkillsAccessibleTableProps {
  nodes: SkillGraphNode[];
  selectedId: string;
  activeCluster: SkillClusterId | 'ALL';
  onSelectNode: (id: string) => void;
  onFilterMissions: (node: SkillGraphNode) => void;
}

export function SkillsAccessibleTable({
  nodes,
  selectedId,
  activeCluster,
  onSelectNode,
  onFilterMissions,
}: SkillsAccessibleTableProps) {
  const visibleNodes =
    activeCluster === 'ALL' ? nodes : nodes.filter((n) => n.cluster === activeCluster);

  return (
    <div className="border border-[var(--border-subtle)] bg-[var(--bg-void)]">
      {/* Desktop semantic table */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              <th className="px-3.5 py-2.5">Skill</th>
              <th className="px-3.5 py-2.5">Cluster</th>
              <th className="px-3.5 py-2.5">Level</th>
              <th className="px-3.5 py-2.5">Linked Projects</th>
              <th className="px-3.5 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleNodes.map((node) => {
              const cluster = SKILL_CLUSTERS[node.cluster];
              const isSelected = node.id === selectedId;
              return (
                <tr
                  key={node.id}
                  onClick={() => onSelectNode(node.id)}
                  className={`cursor-pointer border-b border-[var(--border-subtle)]/50 transition-colors hover:bg-[var(--bg-panel)] ${
                    isSelected ? 'bg-[var(--accent-primary)]/10' : ''
                  }`}
                >
                  <td className="px-3.5 py-2.5 font-semibold text-[var(--text-primary)]">
                    <span
                      aria-hidden="true"
                      className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-middle"
                      style={{ backgroundColor: cluster.color }}
                    />
                    {node.label}
                  </td>
                  <td className="px-3.5 py-2.5 text-[var(--text-muted)]">{cluster.label}</td>
                  <td className="px-3.5 py-2.5">
                    <Chip tone={node.level === 'Strong' ? 'accent' : 'default'}>{node.level}</Chip>
                  </td>
                  <td className="px-3.5 py-2.5 text-[var(--text-muted)]">
                    {node.projects.length > 0
                      ? `${node.projects.length} mission${node.projects.length === 1 ? '' : 's'}`
                      : `${node.labs.length} coursework lab${node.labs.length === 1 ? '' : 's'}`}
                  </td>
                  <td className="px-3.5 py-2.5 text-right">
                    {node.filterTarget ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onFilterMissions(node);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 border border-[var(--border-accent)] px-2 py-1 text-[10px] text-[var(--accent-primary)] uppercase hover:bg-[var(--accent-primary)]/15"
                      >
                        <Filter className="h-3 w-3" aria-hidden="true" />
                        Filter
                      </button>
                    ) : (
                      <a
                        href="#timeline"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[10px] text-[var(--text-muted)] underline hover:text-[var(--accent-primary)]"
                      >
                        System Log
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="divide-y divide-[var(--border-subtle)]/60 sm:hidden">
        {visibleNodes.map((node) => {
          const cluster = SKILL_CLUSTERS[node.cluster];
          return (
            <div key={node.id} className="flex items-center justify-between gap-3 p-3 font-mono text-xs">
              <div className="min-w-0 space-y-1">
                <button
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  className="flex cursor-pointer items-center gap-2 text-left font-semibold text-[var(--text-primary)]"
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cluster.color }}
                  />
                  <span className="truncate">{node.label}</span>
                </button>
                <p className="text-[10px] text-[var(--text-muted)]">
                  {cluster.label} · {node.level} ·{' '}
                  {node.projects.length > 0
                    ? `${node.projects.length} missions`
                    : `${node.labs.length} labs`}
                </p>
              </div>
              {node.filterTarget && (
                <button
                  type="button"
                  onClick={() => onFilterMissions(node)}
                  className="shrink-0 cursor-pointer border border-[var(--border-accent)] px-2.5 py-1 text-[10px] text-[var(--accent-primary)] uppercase"
                >
                  Filter
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
