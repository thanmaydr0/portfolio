'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GraduationCap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Profile, Semester } from '@/content/schemas';
import { SectionHeader } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { SectorLogCard } from './SectorLogCard';

interface TimelineSectionProps {
  profile: Profile;
  semesters: Semester[];
}

export function TimelineSection({ profile, semesters }: TimelineSectionProps) {
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const containerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);

  const ordered = [...semesters].sort((a, b) => a.semester - b.semester);
  const latestSemCode = ordered[ordered.length - 1]?.code ?? '';

  const [activeCode, setActiveCode] = useState<string>(latestSemCode || ordered[0]?.code || '');
  const [expandedCodes, setExpandedCodes] = useState<Set<string>>(
    () => new Set([latestSemCode, ordered[ordered.length - 2]?.code ?? ''].filter(Boolean)),
  );

  // Scroll-scrubbed SVG spine draw animation (disabled cleanly for reduced motion / OFF).
  useEffect(() => {
    const container = containerRef.current;
    const line = lineRef.current;
    if (!container || !line) return;

    const totalLen = 1000;
    if (reducedMotion || !fxEnabled) {
      line.style.strokeDasharray = `${totalLen}`;
      line.style.strokeDashoffset = '0';
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    line.style.strokeDasharray = `${totalLen}`;
    line.style.strokeDashoffset = `${totalLen}`;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: 'top 78%',
        end: 'bottom 68%',
        scrub: true,
        onUpdate: (self) => {
          line.style.strokeDashoffset = String(Math.round(totalLen * (1 - self.progress)));
        },
      });
    }, container);

    return () => ctx.revert();
  }, [reducedMotion, fxEnabled]);

  // Active sector detection via IntersectionObserver.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-sector]'));
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const code = best?.target.getAttribute('data-sector');
        if (code) setActiveCode(code);
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.15, 0.5] },
    );
    for (const el of nodes) observer.observe(el);
    return () => observer.disconnect();
  }, [ordered.length]);

  const toggleSector = (code: string) => {
    setExpandedCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  return (
    <section id="timeline" className="scroll-mt-24 space-y-8">
      <Reveal>
        <SectionHeader
          index="04"
          codename="SYSTEM LOG"
          subtitle="Journey"
          description="Chronological engineering sectors built directly from semester coursework, lab repositories, and verified project milestones."
        />

        <div ref={containerRef} className="relative pl-8 sm:pl-12">
          {/* Background static track */}
          <svg
            aria-hidden="true"
            viewBox="0 0 8 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute top-2 bottom-2 left-2.5 h-[calc(100%-16px)] w-2 sm:left-4"
          >
            <line
              x1="4"
              y1="0"
              x2="4"
              y2="1000"
              stroke="var(--border-subtle)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <line
              ref={lineRef}
              x1="4"
              y1="0"
              x2="4"
              y2="1000"
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
            />
          </svg>

          <div className="space-y-6">
            {ordered.map((sem) => {
              const isActive = activeCode === sem.code;
              const isExpanded = expandedCodes.has(sem.code);
              const isCurrent = sem.semester === profile.education.currentSemester;

              return (
                <div key={sem.code} className="relative">
                  {/* Circuit Node Marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-5 -left-8 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-colors sm:-left-10 ${
                      isActive
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] shadow-[0_0_12px_var(--accent-primary)]'
                        : 'border-[var(--accent-primary)] bg-[var(--bg-void)]'
                    }`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--bg-void)]" />
                  </span>

                  <SectorLogCard
                    semester={sem}
                    isActive={isActive}
                    isExpanded={isExpanded}
                    isCurrentSem={isCurrent}
                    onToggle={() => toggleSector(sem.code)}
                  />
                </div>
              );
            })}

            {/* Academic Target Checkpoint */}
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-4 -left-8 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[var(--accent-tertiary)] bg-[var(--bg-void)] sm:-left-10"
              />
              <div className="chamfer-sm flex flex-wrap items-center justify-between gap-3 border border-dashed border-[var(--border-subtle)] bg-[var(--bg-panel)]/55 px-4 py-3 font-mono text-xs">
                <span className="inline-flex items-center gap-2 text-[var(--text-primary)]">
                  <GraduationCap
                    className="h-4 w-4 text-[var(--accent-tertiary)]"
                    aria-hidden="true"
                  />
                  <span>
                    CLASS_{profile.education.expectedGraduationYear} {'//'} {profile.education.degree}
                  </span>
                </span>
                <span className="text-[var(--accent-primary)] uppercase">
                  {profile.purpose.availabilityBadge}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
