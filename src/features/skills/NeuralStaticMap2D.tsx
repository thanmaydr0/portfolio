'use client';

import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationLinkDatum,
  type SimulationNodeDatum,
} from 'd3-force';
import { useMemo } from 'react';
import {
  SKILL_CLUSTERS,
  type SkillClusterId,
  type SkillGraphData,
  type SkillGraphNode,
} from './buildSkillGraph';

interface SimNode extends SimulationNodeDatum {
  id: string;
  data: SkillGraphNode;
}

interface SimLink extends SimulationLinkDatum<SimNode> {
  weight: number;
}

const WIDTH = 940;
const HEIGHT = 560;

const CLUSTER_POS: Record<SkillClusterId, { x: number; y: number }> = {
  frontend: { x: 210, y: 135 },
  cloud: { x: 470, y: 100 },
  backend: { x: 735, y: 145 },
  languages: { x: 185, y: 395 },
  databases: { x: 455, y: 305 },
  aiml: { x: 735, y: 390 },
  security: { x: 470, y: 475 },
};

interface NeuralStaticMap2DProps {
  graph: SkillGraphData;
  selectedId: string;
  hoveredId: string | null;
  activeCluster: SkillClusterId | 'ALL';
  onHoverNode: (id: string | null) => void;
  onSelectAndFilter: (node: SkillGraphNode) => void;
}

export function NeuralStaticMap2D({
  graph,
  selectedId,
  hoveredId,
  activeCluster,
  onHoverNode,
  onSelectAndFilter,
}: NeuralStaticMap2DProps) {
  const layout = useMemo(() => {
    const nodes: SimNode[] = graph.nodes.map((node, i) => ({
      id: node.id,
      data: node,
      x: CLUSTER_POS[node.cluster].x + Math.cos(i * 1.4) * 28,
      y: CLUSTER_POS[node.cluster].y + Math.sin(i * 1.4) * 28,
    }));

    const links: SimLink[] = graph.edges.map((e) => ({
      source: e.sourceId,
      target: e.targetId,
      weight: e.weight,
    }));

    // Deterministic static layout computed synchronously without RAF loops for LOW tier.
    const sim = forceSimulation<SimNode, SimLink>(nodes)
      .stop()
      .force(
        'link',
        forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(115)
          .strength(0.22),
      )
      .force('charge', forceManyBody<SimNode>().strength(-250))
      .force('x', forceX<SimNode>((d) => CLUSTER_POS[d.data.cluster].x).strength(0.28))
      .force('y', forceY<SimNode>((d) => CLUSTER_POS[d.data.cluster].y).strength(0.28))
      .force('collide', forceCollide<SimNode>((d) => d.data.radius + 42));

    sim.tick(240);

    for (const n of nodes) {
      n.x = Math.max(75, Math.min(WIDTH - 75, n.x ?? WIDTH / 2));
      n.y = Math.max(n.data.radius + 22, Math.min(HEIGHT - n.data.radius - 36, n.y ?? HEIGHT / 2));
    }

    return { nodes, links };
  }, [graph]);

  const focusId = hoveredId ?? selectedId;

  return (
    <div className="relative overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)] p-2">
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label="2D Neural Skill Map topology"
        className="h-auto w-full"
      >
        {/* Edge layer */}
        {layout.links.map((link, idx) => {
          const s = link.source as SimNode;
          const t = link.target as SimNode;
          const lit = s.id === focusId || t.id === focusId;
          const color = SKILL_CLUSTERS[s.id === focusId ? s.data.cluster : t.data.cluster].color;
          return (
            <line
              key={idx}
              x1={s.x}
              y1={s.y}
              x2={t.x}
              y2={t.y}
              stroke={lit ? color : 'rgba(255,255,255,0.13)'}
              strokeWidth={lit ? 2.1 : 0.85}
              strokeOpacity={lit ? 0.9 : 0.65}
            />
          );
        })}

        {/* Node circles layer */}
        {layout.nodes.map((node) => {
          const meta = SKILL_CLUSTERS[node.data.cluster];
          const isFocus = node.id === focusId;
          const dimmed = activeCluster !== 'ALL' && node.data.cluster !== activeCluster;
          const x = node.x ?? WIDTH / 2;
          const y = node.y ?? HEIGHT / 2;

          return (
            <g
              key={node.id}
              tabIndex={0}
              role="button"
              aria-label={`${node.data.label} (${node.data.level}) — ${node.data.projects.length} projects`}
              onMouseEnter={() => onHoverNode(node.id)}
              onMouseLeave={() => onHoverNode(null)}
              onFocus={() => onHoverNode(node.id)}
              onClick={() => onSelectAndFilter(node.data)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectAndFilter(node.data);
                }
              }}
              style={{ cursor: 'pointer', opacity: dimmed ? 0.28 : 1 }}
              className="focus:outline-none"
            >
              <circle
                cx={x}
                cy={y}
                r={node.data.radius}
                fill={isFocus ? meta.color : '#0c0d14'}
                stroke={meta.color}
                strokeWidth={isFocus ? 2.6 : 1.7}
              />
              <text
                x={x}
                y={y + 3.5}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
                fill={isFocus ? '#05060a' : '#f3f5f8'}
              >
                {node.data.projects.length || node.data.labs.length}
              </text>
            </g>
          );
        })}

        {/* Dedicated top label pill layer so labels never render behind edges or circles */}
        {layout.nodes.map((node) => {
          const meta = SKILL_CLUSTERS[node.data.cluster];
          const isFocus = node.id === focusId;
          const dimmed = activeCluster !== 'ALL' && node.data.cluster !== activeCluster;
          const x = node.x ?? WIDTH / 2;
          const y = node.y ?? HEIGHT / 2;
          const labelY = y + node.data.radius + 14;
          const pillW = node.data.label.length * 6.8 + 12;

          return (
            <g
              key={`${node.id}-label`}
              style={{ pointerEvents: 'none', opacity: dimmed ? 0.28 : 1 }}
            >
              <rect
                x={x - pillW / 2}
                y={labelY - 9}
                width={pillW}
                height={16}
                rx={2}
                fill="#05060a"
                fillOpacity={0.92}
              />
              <text
                x={x}
                y={labelY + 2}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight={isFocus ? '700' : '500'}
                fontFamily="monospace"
                fill={isFocus ? meta.color : '#e2e8f0'}
              >
                {node.data.label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="mt-1 px-2 font-mono text-[10px] text-[var(--text-muted)] uppercase">
        2D LOW-TIER FALLBACK · TAB/CLICK NODE TO INSPECT &amp; FILTER MISSIONS
      </p>
    </div>
  );
}
