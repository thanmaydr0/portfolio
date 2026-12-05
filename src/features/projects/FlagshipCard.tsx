'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowUpRight, GitCommit, Star } from 'lucide-react';
import { useState, type KeyboardEvent, type MouseEvent } from 'react';
import { Chip, NeonButton } from '@/components/ui';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { cn } from '@/lib/cn';
import type { ProjectListItem } from './filterProjects';

interface FlagshipCardProps {
  item: ProjectListItem;
  index: number;
  onArrowNav?: (index: number, direction: 'prev' | 'next') => void;
  cardRef?: (el: HTMLElement | null) => void;
  className?: string;
}

const STATUS_DOT: Record<string, string> = {
  live: 'bg-emerald-400 shadow-[0_0_8px_#34d399]',
  shipped: 'bg-[var(--accent-tertiary)] shadow-[0_0_8px_var(--accent-tertiary)]',
  prototype: 'bg-amber-400 shadow-[0_0_8px_#fbbf24]',
  archived: 'bg-zinc-500',
};

export function FlagshipCard({
  item,
  index,
  onArrowNav,
  cardRef,
  className,
}: FlagshipCardProps) {
  const router = useRouter();
  const { effectiveTier, reducedMotion, fxEnabled } = usePerformanceTier();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const { frontmatter: p, stats } = item;

  const allowTilt =
    fxEnabled && !reducedMotion && (effectiveTier === 'ULTRA' || effectiveTier === 'HIGH');

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!allowTilt) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: Number((-py * 8).toFixed(2)), ry: Number((px * 9).toFixed(2)) });
  };

  const handleMouseLeave = () => {
    if (tilt.rx !== 0 || tilt.ry !== 0) setTilt({ rx: 0, ry: 0 });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onArrowNav?.(index, 'next');
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onArrowNav?.(index, 'prev');
    } else if (e.key === 'Enter' && e.target === e.currentTarget) {
      e.preventDefault();
      router.push(`/projects/${p.slug}`);
    }
  };

  const pushedLabel = stats?.pushedAt ?? p.dates.updated;

  return (
    <motion.article
      ref={cardRef}
      layout={!reducedMotion}
      tabIndex={0}
      aria-label={`${p.title} (${p.codename}) — press Enter to open dossier`}
      onKeyDown={handleKeyDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        allowTilt
          ? {
              transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: 'transform 160ms ease-out',
            }
          : undefined
      }
      className={cn(
        'chamfer-md group relative flex flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 transition-colors hover:border-[var(--accent-primary)] focus-visible:border-[var(--accent-primary)]',
        className,
      )}
    >
      {/* Cover with Chromatic Hover & Scanline Reveal */}
      <Link
        href={`/projects/${p.slug}`}
        tabIndex={-1}
        className="relative block aspect-video w-full overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-void)]"
      >
        <picture>
          <source srcSet={p.coverAvif} type="image/avif" />
          <img
            src={p.cover}
            alt={`${p.title} schematic cover`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            style={{
              backgroundImage: `url("${p.blurDataUrl}")`,
              backgroundSize: 'cover',
            }}
          />
        </picture>

        {fxEnabled && (
          <>
            {/* Chromatic hover edge glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen transition-opacity duration-200 group-hover:opacity-45"
              style={{
                boxShadow:
                  'inset 3px 0 0 var(--accent-primary), inset -3px 0 0 var(--accent-tertiary)',
              }}
            />
            {/* Scanline reveal sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 translate-y-[-100%] bg-gradient-to-b from-transparent via-[var(--accent-primary)]/20 to-transparent transition-transform duration-500 group-hover:translate-y-[100%]"
            />
          </>
        )}

        <div className="absolute top-3 left-3 flex items-center gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/85 px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase backdrop-blur-sm">
          <span
            aria-hidden="true"
            className={cn('h-2 w-2 rounded-full', STATUS_DOT[p.status] ?? STATUS_DOT.prototype)}
          />
          <span className="text-[var(--text-primary)]">{p.status}</span>
        </div>

        <span className="absolute right-3 bottom-3 bg-[var(--bg-void)]/85 px-2 py-0.5 font-mono text-[10px] text-[var(--accent-primary)] uppercase">
          SEM_0{p.semester}
        </span>
      </Link>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[var(--accent-primary)] uppercase">
            <span>{p.codename}</span>
            <span>{p.role}</span>
          </div>
          <h3 className="text-xl font-bold tracking-tight text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
            <Link href={`/projects/${p.slug}`} className="link-scan">
              {p.title}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm text-[var(--text-muted)]">{p.tagline}</p>
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {p.stack.slice(0, 4).map((tech) => (
              <Chip key={tech}>{tech}</Chip>
            ))}
            {p.stack.length > 4 && <Chip tone="info">+{p.stack.length - 4}</Chip>}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
              {stats ? (
                <span className="inline-flex items-center gap-1" title="GitHub stars">
                  <Star className="h-3 w-3 text-[var(--accent-secondary)]" />
                  {stats.stars}
                </span>
              ) : (
                <span>LOCAL</span>
              )}
              <span className="inline-flex items-center gap-1" title="Last push / update">
                <GitCommit className="h-3 w-3 text-[var(--accent-primary)]" />
                {pushedLabel}
              </span>
            </div>

            <Link href={`/projects/${p.slug}`}>
              <NeonButton size="sm" variant="primary">
                OPEN DOSSIER
                <ArrowUpRight className="h-3.5 w-3.5" />
              </NeonButton>
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
