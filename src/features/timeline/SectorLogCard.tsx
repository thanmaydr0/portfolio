'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  Cpu,
  ExternalLink,
  FlaskConical,
  FolderGit2,
} from 'lucide-react';
import type { Semester } from '@/content/schemas';
import { Chip } from '@/components/ui';
import { ParallaxLayer } from '@/components/motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

interface SectorLogCardProps {
  semester: Semester;
  isActive: boolean;
  isExpanded: boolean;
  isCurrentSem: boolean;
  onToggle: () => void;
}

export function SectorLogCard({
  semester,
  isActive,
  isExpanded,
  isCurrentSem,
  onToggle,
}: SectorLogCardProps) {
  const { reducedMotion } = usePerformanceTier();
  const isMissingDisk = semester.status === 'not_found_on_disk';

  return (
    <div
      data-sector={semester.code}
      className={`chamfer-md relative border transition-colors ${
        isActive
          ? 'border-[var(--border-accent)] bg-[var(--bg-panel)] shadow-[var(--glow-primary)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-panel)]/85'
      }`}
    >
      {/* Background Parallax Sector Code Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-2 right-4 overflow-hidden opacity-[0.06] select-none"
      >
        <ParallaxLayer offsetY={16}>
          <span className="font-mono text-5xl font-bold tracking-tighter text-[var(--accent-primary)] sm:text-6xl">
            {semester.code}
          </span>
        </ParallaxLayer>
      </div>

      {/* Expand / Collapse Trigger */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="relative z-10 flex w-full cursor-pointer items-start justify-between gap-4 p-4 text-left sm:p-5"
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase">
            <span className="font-bold text-[var(--accent-primary)]">{semester.code}</span>
            {semester.period && (
              <span className="text-[var(--text-muted)]">{'// '}{semester.period}</span>
            )}
            {isCurrentSem && <Chip tone="accent">CURRENT</Chip>}
            {isActive && <Chip tone="info">ACTIVE_SECTOR</Chip>}
            {isMissingDisk && (
              <Chip>NOT_FOUND_ON_DISK</Chip>
            )}
          </div>

          <h3 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
            {semester.title}
          </h3>

          <p className="font-mono text-xs text-[var(--text-muted)]">
            {semester.courses.length} Courses · {semester.labs.length} Labs ·{' '}
            {semester.miniProjects.length} Projects
          </p>
        </div>

        <span
          className={`mt-1 inline-flex shrink-0 items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-void)] p-1.5 text-[var(--text-muted)] transition-transform ${
            isExpanded ? 'rotate-180 text-[var(--accent-primary)]' : ''
          }`}
        >
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>

      {/* Expandable Log Payload */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            key="content"
            initial={reducedMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{
              duration: reducedMotion ? 0 : MOTION_DURATIONS.normal,
              ease: MOTION_EASINGS.hud,
            }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-[var(--border-subtle)] px-4 pt-4 pb-5 sm:px-5">
              {/* Highlights */}
              {semester.highlights.length > 0 && (
                <ul className="space-y-1.5 text-sm text-[var(--text-primary)]/90">
                  {semester.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      {isMissingDisk ? (
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-secondary)]"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="mt-0.5 font-mono text-xs text-[var(--accent-primary)]">
                          &gt;
                        </span>
                      )}
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Courses */}
              {semester.courses.length > 0 && (
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[var(--accent-tertiary)] uppercase">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Logged Coursework ({semester.courses.length})
                  </p>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {semester.courses.map((course) => (
                      <li
                        key={course}
                        className="border border-[var(--border-subtle)] bg-[var(--bg-void)]/75 px-3 py-2 font-mono text-xs text-[var(--text-primary)]"
                      >
                        {course}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Labs */}
              {semester.labs.length > 0 && (
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[var(--accent-secondary)] uppercase">
                    <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                    Course Labs ({semester.labs.length})
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {semester.labs.map((lab) => (
                      <div
                        key={lab.title}
                        className="space-y-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/75 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                            {lab.title}
                          </h4>
                          {lab.repo && (
                            <a
                              href={lab.repo}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`${lab.title} repository`}
                              className="text-[var(--accent-primary)] hover:opacity-80"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">{lab.summary}</p>
                        {lab.stack.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {lab.stack.map((tech) => (
                              <Chip key={tech}>{tech}</Chip>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Mini-Projects & Builds */}
              {semester.miniProjects.length > 0 && (
                <div className="space-y-2">
                  <p className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider text-[var(--accent-primary)] uppercase">
                    <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Builds &amp; Mini-Projects ({semester.miniProjects.length})
                  </p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {semester.miniProjects.map((proj) => (
                      <div
                        key={proj.title}
                        className="flex flex-col justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/75 p-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            {proj.slug ? (
                              <Link
                                href={`/projects/${proj.slug}`}
                                className="font-mono text-xs font-semibold text-[var(--text-primary)] underline decoration-[var(--accent-primary)]/40 underline-offset-4 hover:text-[var(--accent-primary)]"
                              >
                                {proj.title}
                              </Link>
                            ) : (
                              <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                                {proj.title}
                              </span>
                            )}
                            {proj.repo && (
                              <a
                                href={proj.repo}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={`${proj.title} GitHub`}
                                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                              </a>
                            )}
                          </div>
                          <p className="text-xs text-[var(--text-muted)]">{proj.summary}</p>
                        </div>
                        {proj.stack.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {proj.stack.slice(0, 4).map((tech) => (
                              <Chip key={tech}>{tech}</Chip>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom coordinate stamp */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)]/50 px-4 py-1.5 font-mono text-[10px] text-[var(--text-muted)] sm:px-5">
        <span className="inline-flex items-center gap-1">
          <Cpu className="h-3 w-3 text-[var(--accent-primary)]" aria-hidden="true" />
          LOG_INDEX // {semester.code}
        </span>
        <span>{isExpanded ? 'CLICK HEADER TO COLLAPSE' : 'CLICK HEADER TO EXPAND LOG'}</span>
      </div>
    </div>
  );
}
