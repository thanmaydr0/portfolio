'use client';

import { motion } from 'framer-motion';
import { Award, CheckCircle2, Lock, Sparkles, Trophy, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Achievement, AchievementsFile } from '@/content/schemas';
import { Chip, Modal, SectionHeader } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { useReveal } from '@/hooks/useReveal';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';

function KindIcon({ kind }: { kind: Achievement['kind'] }) {
  if (kind === 'club') return <Users className="h-5 w-5" aria-hidden="true" />;
  if (kind === 'hackathon' || kind === 'competition') {
    return <Trophy className="h-5 w-5" aria-hidden="true" />;
  }
  return <Award className="h-5 w-5" aria-hidden="true" />;
}

function UnlockCard({
  item,
  index,
  animate,
  onInspect,
}: {
  item: Achievement;
  index: number;
  animate: boolean;
  onInspect: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onInspect}
      initial={animate ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: animate ? MOTION_DURATIONS.normal : 0,
        delay: animate ? index * 0.08 : 0,
        ease: MOTION_EASINGS.hud,
      }}
      className="chamfer-md group relative flex w-full min-w-0 cursor-pointer flex-col justify-between gap-4 border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 p-5 text-left transition-colors hover:border-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
    >
      {/* Top unlock sweep stripe */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5 font-mono text-[10px] tracking-widest uppercase">
        <span className="inline-flex items-center gap-1.5 text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          UNLOCKED // {item.kind}
        </span>
        {item.date && <span className="text-[var(--text-muted)]">{item.date}</span>}
      </div>

      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-[var(--border-accent)] bg-[var(--bg-void)] text-[var(--accent-primary)] transition-colors group-hover:bg-[var(--accent-primary)] group-hover:text-[var(--accent-contrast)]">
          <KindIcon kind={item.kind} />
        </div>
        <div className="min-w-0 space-y-1">
          <h3 className="text-base font-bold text-[var(--text-primary)]">{item.title}</h3>
          <p className="font-mono text-xs text-[var(--accent-tertiary)]">{item.issuer}</p>
        </div>
      </div>

      {item.summary && (
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">{item.summary}</p>
      )}

      <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-[var(--text-muted)] uppercase">
        <span>VERIFIED_RECORD</span>
        <span className="text-[var(--accent-primary)] group-hover:underline">INSPECT &gt;</span>
      </div>
    </motion.button>
  );
}

export function TrophyRoomSection({ achievements }: { achievements: AchievementsFile }) {
  const ref = useRef<HTMLDivElement>(null);
  const { isRevealed } = useReveal(ref, { once: true });
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const [kindFilter, setKindFilter] = useState<'ALL' | Achievement['kind']>('ALL');
  const [selected, setSelected] = useState<Achievement | null>(null);

  const kinds = Array.from(new Set(achievements.items.map((item) => item.kind)));
  const visibleItems =
    kindFilter === 'ALL'
      ? achievements.items
      : achievements.items.filter((i) => i.kind === kindFilter);

  const animate = isRevealed && !reducedMotion && fxEnabled;

  return (
    <section id="achievements" ref={ref} className="scroll-mt-24 space-y-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader
            index="05"
            codename="TROPHY ROOM"
            subtitle="Achievements"
            description="Verified clubs, hackathon prototypes, and staged certification slots sourced strictly from content/achievements.json."
            className="mb-0"
          />

          {kinds.length > 1 && (
            <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setKindFilter('ALL')}
                className={`cursor-pointer border px-2.5 py-1 uppercase transition-colors ${
                  kindFilter === 'ALL'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-muted)]'
                }`}
              >
                All ({achievements.items.length})
              </button>
              {kinds.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKindFilter(k)}
                  className={`cursor-pointer border px-2.5 py-1 uppercase transition-colors ${
                    kindFilter === k
                      ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-muted)]'
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Unlock Toast Banner */}
        {isRevealed && achievements.items.length > 0 && (
          <div className="mt-5 flex items-center justify-between gap-3 border border-[var(--border-accent)] bg-[var(--bg-panel)]/90 px-4 py-2 font-mono text-xs">
            <span className="inline-flex items-center gap-2 text-[var(--accent-primary)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                TROPHY_ROOM // {achievements.items.length} VERIFIED ENTRIES UNLOCKED
              </span>
            </span>
            {achievements.status === 'pending_upload' && (
              <span className="hidden text-[10px] text-[var(--text-muted)] uppercase sm:inline">
                CERTIFICATES: PENDING_UPLOAD
              </span>
            )}
          </div>
        )}

        <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {visibleItems.map((item, idx) => (
            <UnlockCard
              key={item.id}
              item={item}
              index={idx}
              animate={animate}
              onInspect={() => setSelected(item)}
            />
          ))}

          {/* Honest Locked Pending Certifications Card */}
          {achievements.status === 'pending_upload' && (
            <div className="chamfer-md flex min-w-0 flex-col justify-between gap-4 border border-dashed border-[var(--border-subtle)] bg-[var(--bg-panel)]/55 p-5">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)]/60 pb-2.5 font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
                <span className="inline-flex items-center gap-1.5 text-[var(--accent-secondary)]">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  VAULT_LOCKED // CERTIFICATIONS
                </span>
                <span>SLOT_04</span>
              </div>

              <div className="space-y-2">
                <Chip>TODO(user)</Chip>
                <h3 className="text-base font-bold text-[var(--text-primary)]">
                  Certificates Pending Upload
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-muted)]">
                  Verified course &amp; competition certificates will unlock here once uploaded to{' '}
                  <code>content/achievements.json</code> (tracked in <code>docs/TODO.md</code>).
                </p>
              </div>

              <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                ZERO_FABRICATED_CREDENTIALS
              </span>
            </div>
          )}
        </div>
      </Reveal>

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `TROPHY // ${selected.kind.toUpperCase()}` : 'TROPHY'}
        telemetry={selected?.date ?? 'VERIFIED'}
      >
        {selected && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xl font-bold text-[var(--text-primary)]">{selected.title}</h3>
              <p className="font-mono text-xs text-[var(--accent-primary)]">{selected.issuer}</p>
            </div>
            {selected.summary && (
              <p className="text-sm leading-relaxed text-[var(--text-primary)]/90">
                {selected.summary}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Chip tone="accent">{selected.kind}</Chip>
              {selected.credentialId && <Chip>ID: {selected.credentialId}</Chip>}
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}
