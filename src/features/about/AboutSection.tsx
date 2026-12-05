'use client';

import { ChevronRight, Eye, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { Profile } from '@/content/schemas';
import { Chip, DataReadout, HudPanel, SectionHeader } from '@/components/ui';
import { Reveal } from '@/components/motion';
import { useEasterEggStore } from '@/features/easter/easterEggStore';
import { DecodeTextBlock } from './DecodeTextBlock';
import { HolographicIdCard } from './HolographicIdCard';

export function AboutSection({ profile }: { profile: Profile }) {
  const [loreOpen, setLoreOpen] = useState(false);
  const unlockEgg = useEasterEggStore((s) => s.unlockEgg);

  return (
    <section id="about" className="scroll-mt-24 space-y-8">
      <Reveal>
        <SectionHeader
          index="01"
          codename="IDENTITY.DAT"
          subtitle="About"
          description={profile.identity.oneLineBio}
        />

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
          <div className="min-w-0">
            <HolographicIdCard profile={profile} />
          </div>

          <HudPanel
            title="IDENTITY.DAT // NEURAL_BIO"
            telemetry="SCROLL_DECODED"
            className="min-w-0"
          >
            <div className="space-y-5">
              <DecodeTextBlock
                text={profile.identity.bio}
                className="text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-base"
              />

              {/* Core Pillars */}
              <div className="flex flex-wrap items-center gap-2">
                {profile.skills.threeWords.map((word) => (
                  <Chip key={word} tone="accent">
                    {word.toUpperCase()}
                  </Chip>
                ))}
                <span className="font-mono text-[11px] text-[var(--text-muted)]">
                  {'// CORE_ATTRIBUTES'}
                </span>
              </div>

              {/* Verified Quick Facts */}
              <div className="grid gap-3 sm:grid-cols-2">
                <DataReadout label="Institution" value={profile.education.institution} accent />
                <DataReadout
                  label="Work Preference"
                  value={profile.purpose.workPreference}
                />
                <DataReadout
                  label="Target Roles"
                  value={profile.purpose.targetRoles.join(', ')}
                />
                <DataReadout
                  label="Leveling Up"
                  value={profile.skills.currentlyLearning.join(', ')}
                />
              </div>

              {/* Hidden-in-Plain-Sight Lore Trigger */}
              <div className="border-t border-[var(--border-subtle)] pt-3">
                <button
                  type="button"
                  aria-expanded={loreOpen}
                  onClick={() => {
                    const next = !loreOpen;
                    setLoreOpen(next);
                    if (next) unlockEgg('lore');
                  }}
                  className="inline-flex cursor-pointer items-center gap-2 font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
                >
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
                  <span>HIDDEN_LORE // INSPECT_SIDE_CHANNELS</span>
                  <ChevronRight
                    className={`h-3.5 w-3.5 transition-transform ${loreOpen ? 'rotate-90' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {loreOpen && (
                  <div className="mt-3 grid gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/80 p-3 font-mono text-xs text-[var(--text-muted)] sm:grid-cols-3">
                    <div>
                      <span className="block text-[10px] text-[var(--accent-tertiary)] uppercase">
                        OFF_CLOCK
                      </span>
                      <span className="text-[var(--text-primary)]">
                        {profile.skills.hobbies.join(' & ')} ({profile.education.clubs.join(', ')})
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-[var(--accent-secondary)] uppercase">
                        PROTOCOL_REJECT
                      </span>
                      <span className="text-[var(--text-primary)]">
                        {profile.skills.notInterestedIn.join(', ')} [BLOCKED]
                      </span>
                    </div>
                    <div className="flex items-start gap-1.5">
                      <Terminal className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                      <div>
                        <span className="block text-[10px] text-[var(--accent-primary)] uppercase">
                          VISUAL_REF
                        </span>
                        <span className="text-[var(--text-primary)]">
                          {profile.design.reference} · {profile.design.defaultTheme}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </HudPanel>
        </div>
      </Reveal>
    </section>
  );
}
