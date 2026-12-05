'use client';

import { Network, Table2 } from 'lucide-react';
import { useState } from 'react';
import { SectionHeader } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { useProjectFilterStore } from '@/features/projects/projectFilterStore';
import {
  SKILL_CLUSTERS,
  type SkillClusterId,
  type SkillGraphData,
  type SkillGraphNode,
} from './buildSkillGraph';
import { NeuralCanvasGraph } from './NeuralCanvasGraph';
import { NeuralStaticMap2D } from './NeuralStaticMap2D';
import { SkillInspectorPanel } from './SkillInspectorPanel';
import { SkillsAccessibleTable } from './SkillsAccessibleTable';

export function SkillsSection({ graph }: { graph: SkillGraphData }) {
  const { effectiveTier, reducedMotion } = usePerformanceTier();
  const applySkillFilter = useProjectFilterStore((s) => s.applySkillFilter);

  const [viewOverride, setViewOverride] = useState<'auto' | 'graph' | 'table'>('auto');
  const [activeCluster, setActiveCluster] = useState<SkillClusterId | 'ALL'>('ALL');
  const [selectedId, setSelectedId] = useState<string>(graph.nodes[0]?.id ?? 'react');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const showTableDefault = reducedMotion || effectiveTier === 'OFF';
  const showTable = viewOverride === 'table' || (viewOverride === 'auto' && showTableDefault);
  const useStatic2DFallback = effectiveTier === 'LOW' || effectiveTier === 'OFF' || reducedMotion;

  const inspectId = hoveredId ?? selectedId;
  const inspectedNode =
    graph.nodes.find((n) => n.id === inspectId) ?? graph.nodes[0];

  const triggerFilterAndScroll = (node: SkillGraphNode) => {
    setSelectedId(node.id);
    if (!node.filterTarget) return;

    applySkillFilter(node.filterTarget, node.label);
    const el = document.getElementById('projects');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <section id="skills" className="scroll-mt-24 space-y-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            index="02"
            codename="NEURAL MAP"
            subtitle="Skills"
            description="Force-directed skill topology — node radius reflects honest self-assessed levels; edges map co-occurrence across projects. Click any node to filter the Mission Database."
            className="mb-0"
          />

          {/* Graph vs Accessible Table Toggle */}
          <div
            role="group"
            aria-label="Skills visualization mode"
            className="inline-flex border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-0.5 font-mono text-[11px]"
          >
            <button
              type="button"
              aria-pressed={!showTable}
              onClick={() => setViewOverride('graph')}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                !showTable
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              Graph
            </button>
            <button
              type="button"
              aria-pressed={showTable}
              onClick={() => setViewOverride('table')}
              className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                showTable
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
              Table
            </button>
          </div>
        </div>

        {/* Cluster Filter & Legend Strip */}
        <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setActiveCluster('ALL')}
            className={`cursor-pointer border px-2.5 py-1 uppercase transition-colors ${
              activeCluster === 'ALL'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Clusters ({graph.nodes.length})
          </button>
          {(Object.keys(SKILL_CLUSTERS) as SkillClusterId[]).map((cid) => {
            const meta = SKILL_CLUSTERS[cid];
            const active = activeCluster === cid;
            return (
              <button
                key={cid}
                type="button"
                onClick={() => setActiveCluster(cid)}
                className={`inline-flex cursor-pointer items-center gap-1.5 border px-2.5 py-1 uppercase transition-colors ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--text-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.color }}
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Graph + Inspector Grid */}
        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.95fr)]">
          <div className="min-w-0">
            {showTable ? (
              <SkillsAccessibleTable
                nodes={graph.nodes}
                selectedId={selectedId}
                activeCluster={activeCluster}
                onSelectNode={(id) => setSelectedId(id)}
                onFilterMissions={triggerFilterAndScroll}
              />
            ) : useStatic2DFallback ? (
              <NeuralStaticMap2D
                graph={graph}
                selectedId={selectedId}
                hoveredId={hoveredId}
                activeCluster={activeCluster}
                onHoverNode={setHoveredId}
                onSelectAndFilter={triggerFilterAndScroll}
              />
            ) : (
              <NeuralCanvasGraph
                graph={graph}
                tier={effectiveTier}
                selectedId={selectedId}
                hoveredId={hoveredId}
                activeCluster={activeCluster}
                onHoverNode={setHoveredId}
                onSelectAndFilter={triggerFilterAndScroll}
              />
            )}
          </div>

          {inspectedNode && (
            <SkillInspectorPanel
              node={inspectedNode}
              edges={graph.edges}
              allNodes={graph.nodes}
              onSelectNode={(id) => setSelectedId(id)}
              onFilterMissions={triggerFilterAndScroll}
            />
          )}
        </div>
      </Reveal>
    </section>
  );
}
