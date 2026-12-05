'use client';

import Link from 'next/link';
import { ArrowDownRight, ArrowUpRight, Filter } from 'lucide-react';
import { Chip, HudPanel, NeonButton } from '@/components/ui';
import { SKILL_CLUSTERS, type SkillGraphEdge, type SkillGraphNode } from './buildSkillGraph';

interface SkillInspectorPanelProps {
  node: SkillGraphNode;
  edges: SkillGraphEdge[];
  allNodes: SkillGraphNode[];
  onSelectNode: (id: string) => void;
  onFilterMissions: (node: SkillGraphNode) => void;
}

export function SkillInspectorPanel({
  node,
  edges,
  allNodes,
  onSelectNode,
  onFilterMissions,
}: SkillInspectorPanelProps) {
  const clusterMeta = SKILL_CLUSTERS[node.cluster];

  const connected = edges
    .filter((e) => e.sourceId === node.id || e.targetId === node.id)
    .map((e) => {
      const peerId = e.sourceId === node.id ? e.targetId : e.sourceId;
      const peer = allNodes.find((n) => n.id === peerId);
      return peer ? { peer, weight: e.weight } : null;
    })
    .filter((item): item is { peer: SkillGraphNode; weight: number } => item !== null)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6);

  return (
    <HudPanel
      title={`NODE // ${node.label.toUpperCase()}`}
      telemetry={`${node.level.toUpperCase()} · ${clusterMeta.label.toUpperCase()}`}
      className="h-full"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: clusterMeta.color }}
            />
            <Chip tone="accent">{node.level}</Chip>
            <Chip>{clusterMeta.label}</Chip>
          </div>
          <span className="font-mono text-[10px] text-[var(--text-muted)]">
            {node.projects.length} project{node.projects.length === 1 ? '' : 's'}
          </span>
        </div>

        <p className="font-mono text-[11px] text-[var(--text-muted)]">
          Basis: <span className="text-[var(--text-primary)]">{node.levelBasis}</span>
        </p>

        {/* Action Button */}
        {node.filterTarget ? (
          <NeonButton
            size="sm"
            onClick={() => onFilterMissions(node)}
            className="w-full justify-center"
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Filter Mission Database ({node.projects.length})
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </NeonButton>
        ) : (
          <a
            href="#timeline"
            className="inline-flex w-full items-center justify-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 font-mono text-xs text-[var(--text-muted)] uppercase transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <span>Coursework Lab Track in System Log</span>
            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}

        {/* Connected Skill Nodes */}
        {connected.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              CO-OCCURS WITH
            </p>
            <div className="flex flex-wrap gap-1.5">
              {connected.map(({ peer, weight }) => (
                <button
                  key={peer.id}
                  type="button"
                  onClick={() => onSelectNode(peer.id)}
                  className="cursor-pointer border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                >
                  {peer.label} ({weight})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Related Projects */}
        {node.projects.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              LINKED MISSIONS ({node.projects.length})
            </p>
            <ul className="max-h-44 space-y-1 overflow-y-auto pr-1">
              {node.projects.slice(0, 6).map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="flex items-center justify-between gap-2 border border-[var(--border-subtle)]/70 bg-[var(--bg-void)]/70 px-2.5 py-1.5 font-mono text-[11px] transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <span className="truncate text-[var(--text-primary)]">{p.title}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[var(--accent-primary)] uppercase">
                      {p.tier.slice(0, 4)}
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Coursework Labs (when applicable) */}
        {node.labs.length > 0 && (
          <div className="space-y-1.5">
            <p className="font-mono text-[10px] tracking-wider text-[var(--text-muted)] uppercase">
              SEMESTER LABS ({node.labs.length})
            </p>
            <ul className="space-y-1">
              {node.labs.map((lab) => (
                <li
                  key={`${lab.semesterCode}-${lab.title}`}
                  className="border border-[var(--border-subtle)]/60 bg-[var(--bg-void)]/60 px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)]"
                >
                  <span className="text-[var(--accent-tertiary)]">{lab.semesterCode}</span> ·{' '}
                  <span className="text-[var(--text-primary)]">{lab.title}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </HudPanel>
  );
}
