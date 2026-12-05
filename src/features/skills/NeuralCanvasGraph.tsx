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
import { useEffect, useRef } from 'react';
import type { FxTier } from '@/features/perf/detectHardwareTier';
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

const CLUSTER_OFFSETS: Record<SkillClusterId, { nx: number; ny: number }> = {
  frontend: { nx: 0.25, ny: 0.28 },
  backend: { nx: 0.74, ny: 0.28 },
  cloud: { nx: 0.5, ny: 0.2 },
  aiml: { nx: 0.72, ny: 0.72 },
  databases: { nx: 0.45, ny: 0.65 },
  languages: { nx: 0.22, ny: 0.74 },
  security: { nx: 0.5, ny: 0.85 },
};

interface NeuralCanvasGraphProps {
  graph: SkillGraphData;
  tier: FxTier;
  selectedId: string;
  hoveredId: string | null;
  activeCluster: SkillClusterId | 'ALL';
  onHoverNode: (id: string | null) => void;
  onSelectAndFilter: (node: SkillGraphNode) => void;
}

export function NeuralCanvasGraph({
  graph,
  tier,
  selectedId,
  hoveredId,
  activeCluster,
  onHoverNode,
  onSelectAndFilter,
}: NeuralCanvasGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const selectedRef = useRef(selectedId);
  const hoveredRef = useRef(hoveredId);
  const clusterRef = useRef(activeCluster);
  const callbacksRef = useRef({ onHoverNode, onSelectAndFilter });
  const scheduleDrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    selectedRef.current = selectedId;
    hoveredRef.current = hoveredId;
    clusterRef.current = activeCluster;
    callbacksRef.current = { onHoverNode, onSelectAndFilter };
    scheduleDrawRef.current?.();
  }, [selectedId, hoveredId, activeCluster, onHoverNode, onSelectAndFilter]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = container.clientWidth || 680;
    let height = container.clientHeight || 460;
    const dpr = Math.min(window.devicePixelRatio || 1, tier === 'ULTRA' ? 2 : 1.5);

    const resizeCanvas = () => {
      width = Math.max(300, container.clientWidth);
      height = Math.max(360, container.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const simNodes: SimNode[] = graph.nodes.map((node, idx) => {
      const anchor = CLUSTER_OFFSETS[node.cluster];
      return {
        id: node.id,
        data: node,
        x: width * anchor.nx + Math.cos(idx) * 28,
        y: height * anchor.ny + Math.sin(idx) * 28,
      };
    });

    const simLinks: SimLink[] = graph.edges.map((e) => ({
      source: e.sourceId,
      target: e.targetId,
      weight: e.weight,
    }));

    const sim = forceSimulation<SimNode, SimLink>(simNodes)
      .force(
        'link',
        forceLink<SimNode, SimLink>(simLinks)
          .id((d) => d.id)
          .distance((l) => Math.max(58, 128 - l.weight * 8))
          .strength((l) => Math.min(0.42, 0.08 + l.weight * 0.035)),
      )
      .force('charge', forceManyBody<SimNode>().strength(-210))
      .force(
        'x',
        forceX<SimNode>((d) => width * CLUSTER_OFFSETS[d.data.cluster].nx).strength(0.22),
      )
      .force(
        'y',
        forceY<SimNode>((d) => height * CLUSTER_OFFSETS[d.data.cluster].ny).strength(0.22),
      )
      .force(
        'collide',
        forceCollide<SimNode>((d) => d.data.radius + 26),
      );

    let dragNode: SimNode | null = null;
    let pointerDownPos: { x: number; y: number } | null = null;
    let isVisible = true;
    let drawPending = false;

    const draw = () => {
      drawPending = false;
      if (!isVisible || document.hidden) return;

      ctx.clearRect(0, 0, width, height);

      // Subtle sector crosshairs
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let gx = 60; gx < width; gx += 60) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 60; gy < height; gy += 60) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      const focusId = hoveredRef.current ?? selectedRef.current;
      const clusterFilter = clusterRef.current;
      const connectedToFocus = new Set<string>([focusId]);
      for (const l of simLinks) {
        const s = typeof l.source === 'object' ? l.source.id : String(l.source);
        const t = typeof l.target === 'object' ? l.target.id : String(l.target);
        if (s === focusId) connectedToFocus.add(t);
        if (t === focusId) connectedToFocus.add(s);
      }

      // Draw edges
      for (const l of simLinks) {
        const s = l.source as SimNode;
        const t = l.target as SimNode;
        if (s.x === undefined || s.y === undefined || t.x === undefined || t.y === undefined) {
          continue;
        }
        const isLit = s.id === focusId || t.id === focusId;
        const matchesCluster =
          clusterFilter === 'ALL' ||
          s.data.cluster === clusterFilter ||
          t.data.cluster === clusterFilter;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(t.x, t.y);
        ctx.lineWidth = isLit ? Math.min(2.8, 1 + l.weight * 0.22) : 0.85;
        ctx.strokeStyle = isLit
          ? SKILL_CLUSTERS[s.id === focusId ? s.data.cluster : t.data.cluster].color
          : matchesCluster
            ? 'rgba(255, 255, 255, 0.14)'
            : 'rgba(255, 255, 255, 0.04)';
        ctx.globalAlpha = isLit ? 0.88 : 1;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Draw nodes + labels
      ctx.font = '600 11px ui-monospace, SFMono-Regular, monospace';
      ctx.textAlign = 'center';

      for (const node of simNodes) {
        const nx = Math.max(node.data.radius + 16, Math.min(width - node.data.radius - 16, node.x ?? width / 2));
        const ny = Math.max(node.data.radius + 16, Math.min(height - node.data.radius - 26, node.y ?? height / 2));
        node.x = nx;
        node.y = ny;

        const meta = SKILL_CLUSTERS[node.data.cluster];
        const isFocus = node.id === focusId;
        const isNeighbor = connectedToFocus.has(node.id);
        const matchesCluster = clusterFilter === 'ALL' || node.data.cluster === clusterFilter;
        const alpha = !matchesCluster ? 0.22 : isFocus || isNeighbor ? 1 : 0.55;

        ctx.save();
        ctx.globalAlpha = alpha;

        if (isFocus) {
          ctx.shadowColor = meta.color;
          ctx.shadowBlur = 16;
        }

        ctx.beginPath();
        ctx.arc(nx, ny, node.data.radius, 0, Math.PI * 2);
        ctx.fillStyle = isFocus ? meta.color : '#0c0d14';
        ctx.fill();
        ctx.lineWidth = isFocus ? 2.5 : 1.75;
        ctx.strokeStyle = meta.color;
        ctx.stroke();
        ctx.restore();

        // Project count inside circle
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = isFocus ? '#05060a' : '#f3f5f8';
        ctx.font = '700 10px ui-monospace, SFMono-Regular, monospace';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(node.data.projects.length || node.data.labs.length), nx, ny);
        ctx.restore();

        // Crisp readable label below node with pill backdrop
        ctx.save();
        ctx.globalAlpha = alpha;
        const textWidth = ctx.measureText(node.data.label).width;
        const labelY = ny + node.data.radius + 12;
        ctx.fillStyle = 'rgba(5, 6, 10, 0.85)';
        ctx.fillRect(nx - textWidth / 2 - 4, labelY - 7, textWidth + 8, 14);
        ctx.fillStyle = isFocus ? meta.color : '#f3f5f8';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.data.label, nx, labelY);
        ctx.restore();
      }
    };

    const scheduleDraw = () => {
      if (!drawPending) {
        drawPending = true;
        requestAnimationFrame(draw);
      }
    };
    scheduleDrawRef.current = scheduleDraw;

    sim.on('tick', scheduleDraw);

    const findNodeAt = (clientX: number, clientY: number): SimNode | null => {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      for (let i = simNodes.length - 1; i >= 0; i--) {
        const n = simNodes[i];
        if (!n || n.x === undefined || n.y === undefined) continue;
        const dx = x - n.x;
        const dy = y - n.y;
        if (dx * dx + dy * dy <= (n.data.radius + 6) * (n.data.radius + 6)) {
          return n;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const hit = findNodeAt(e.clientX, e.clientY);
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (!hit) return;
      dragNode = hit;
      hit.fx = hit.x;
      hit.fy = hit.y;
      sim.alphaTarget(0.22).restart();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (dragNode) {
        dragNode.fx = e.clientX - rect.left;
        dragNode.fy = e.clientY - rect.top;
        scheduleDraw();
        return;
      }
      const hit = findNodeAt(e.clientX, e.clientY);
      canvas.style.cursor = hit ? 'pointer' : 'grab';
      const nextId = hit?.id ?? null;
      if (nextId !== hoveredRef.current) {
        callbacksRef.current.onHoverNode(nextId);
        scheduleDraw();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (dragNode) {
        dragNode.fx = null;
        dragNode.fy = null;
        sim.alphaTarget(0);
      }
      if (pointerDownPos) {
        const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        if (moved < 6) {
          const hit = findNodeAt(e.clientX, e.clientY);
          if (hit) {
            callbacksRef.current.onSelectAndFilter(hit.data);
          }
        }
      }
      dragNode = null;
      pointerDownPos = null;
    };

    const onPointerLeave = () => {
      if (hoveredRef.current !== null) {
        callbacksRef.current.onHoverNode(null);
        scheduleDraw();
      }
    };

    const onResize = () => {
      resizeCanvas();
      sim.force(
        'x',
        forceX<SimNode>((d) => width * CLUSTER_OFFSETS[d.data.cluster].nx).strength(0.18),
      );
      sim.force(
        'y',
        forceY<SimNode>((d) => height * CLUSTER_OFFSETS[d.data.cluster].ny).strength(0.18),
      );
      sim.alpha(0.35).restart();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (!isVisible) sim.stop();
        else if (sim.alpha() > sim.alphaMin()) sim.restart();
        else scheduleDraw();
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const onVis = () => {
      if (document.hidden) sim.stop();
      else scheduleDraw();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      scheduleDrawRef.current = null;
      sim.stop();
      observer.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [graph, tier]);

  return (
    <div
      ref={containerRef}
      data-cursor="drag"
      className="relative h-[430px] w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)] sm:h-[480px]"
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Interactive force-directed Neural Skill Map. Switch to Table View for keyboard table navigation."
        className="h-full w-full touch-none"
      />
      <p className="pointer-events-none absolute bottom-2.5 left-3 font-mono text-[10px] text-[var(--text-muted)] uppercase">
        DRAG NODES · HOVER TO INSPECT · CLICK TO FILTER MISSION DATABASE
      </p>
    </div>
  );
}
