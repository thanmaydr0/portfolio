'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, GitBranch, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { GithubStatRecord } from '@/content/loaders';
import type { ProjectFrontmatter } from '@/content/schemas';
import { Chip, DataReadout, NeonButton } from '@/components/ui';
import { GlitchText } from '@/components/fx';
import { ParallaxLayer } from '@/components/motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

interface DossierHeaderProps {
  project: ProjectFrontmatter;
  stats: GithubStatRecord | null;
}

export function DossierHeader({ project, stats }: DossierHeaderProps) {
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const [declassified, setDeclassified] = useState(reducedMotion || !fxEnabled);

  useEffect(() => {
    if (reducedMotion || !fxEnabled) return;
    const timer = window.setTimeout(() => setDeclassified(true), 620);
    return () => window.clearTimeout(timer);
  }, [reducedMotion, fxEnabled]);

  const showDeclassified = reducedMotion || !fxEnabled || declassified;

  return (
    <header className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-void)]">
      {/* Parallax Cover Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30">
        <ParallaxLayer offsetY={24} className="h-full w-full">
          <picture>
            <source srcSet={project.coverAvif} type="image/avif" />
            <img
              src={project.cover}
              alt=""
              className="h-full w-full object-cover"
              style={{
                backgroundImage: `url("${project.blurDataUrl}")`,
                backgroundSize: 'cover',
              }}
            />
          </picture>
        </ParallaxLayer>
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,6,10,0.65) 0%, rgba(5,6,10,0.88) 70%, var(--bg-void) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/projects"
            className="link-scan inline-flex items-center gap-2 font-mono text-xs text-[var(--text-muted)] uppercase hover:text-[var(--accent-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Mission Database
          </Link>

          {/* Classified -> Declassified Reveal Stamp */}
          <div className="relative overflow-hidden border border-[var(--border-accent)] bg-[var(--bg-panel)]/90 px-3 py-1 font-mono text-[11px] tracking-widest uppercase">
            {!reducedMotion && fxEnabled && !showDeclassified && (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: MOTION_DURATIONS.slow, ease: MOTION_EASINGS.hud }}
                style={{ transformOrigin: 'left center' }}
                className="absolute inset-0 bg-[var(--accent-primary)]/35"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
              {showDeclassified ? (
                <>
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>DECLASSIFIED // DOSSIER_UNLOCKED</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>CLASSIFIED // DECRYPTING...</span>
                </>
              )}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="accent">{project.tier}</Chip>
            <Chip tone="info">{project.codename}</Chip>
            <Chip>SEM_0{project.semester}</Chip>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl">
            <GlitchText>{project.title}</GlitchText>
          </h1>
          <p className="max-w-3xl text-base text-[var(--text-muted)] sm:text-lg">
            {project.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {project.repo ? (
            <a href={project.repo} target="_blank" rel="noreferrer">
              <NeonButton size="md">
                <GitBranch className="h-4 w-4" />
                Source Repository
              </NeonButton>
            </a>
          ) : (
            <Chip>Repo: Local / Private</Chip>
          )}

          {project.demo ? (
            <a href={project.demo} target="_blank" rel="noreferrer">
              <NeonButton size="md" variant="ghost">
                <ExternalLink className="h-4 w-4" />
                Live Demo
              </NeonButton>
            </a>
          ) : (
            <Chip tone="secondary">Live Demo: TODO(user)</Chip>
          )}
        </div>

        <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-4">
          <DataReadout label="Role" value={project.role} accent />
          <DataReadout label="Status" value={project.status.toUpperCase()} />
          <DataReadout
            label="Timeline"
            value={`${project.dates.created} → ${stats?.pushedAt ?? project.dates.updated}`}
          />
          <DataReadout
            label="Repo Snapshot"
            value={
              stats
                ? `${stats.stars} Stars · ${stats.forks} Forks`
                : 'Local Workspace Only'
            }
          />
        </div>
      </div>
    </header>
  );
}
