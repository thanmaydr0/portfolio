import Link from 'next/link';
import { ChevronDown, FileDown, FolderGit2, Terminal } from 'lucide-react';
import type { Profile } from '@/content/schemas';
import { Chip, HudPanel, NeonButton } from '@/components/ui';
import { GlitchText, ScrambleText } from '@/components/fx';
import { HeroCanvasShell } from '@/components/three/HeroCanvasShell';
import { HeroTaglineRotator } from './HeroTaglineRotator';
import { HeroTelemetryStrip } from './HeroTelemetryStrip';

interface HeroSectionProps {
  profile: Profile;
  projectCount: number;
}

export function HeroSection({ profile, projectCount }: HeroSectionProps) {
  const taglines = [
    profile.identity.oneLineBio,
    profile.purpose.targetRoles.join(' · '),
    profile.skills.threeWords.map((w) => w.toUpperCase()).join(' // '),
  ];

  return (
    <section
      id="hero"
      className="relative flex min-h-[calc(100dvh-58px)] flex-col justify-between overflow-hidden border-b border-[var(--border-subtle)]"
    >
      <HeroCanvasShell heroSectionId="hero" />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-16">
        <div className="max-w-3xl space-y-4 sm:space-y-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Chip tone="accent">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--accent-primary)]"
              />
              {profile.purpose.availabilityBadge}
            </Chip>
            <Chip>{profile.education.degree}</Chip>
            <Chip tone="info">{profile.identity.alias}</Chip>
          </div>

          <div className="space-y-3">
            <p className="font-mono text-xs tracking-[0.24em] text-[var(--accent-primary)] uppercase">
              00 {'//'} <ScrambleText text="MEGACITY_UPLINK // NEURAL_INTERFACE" />
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
              <GlitchText>{profile.identity.displayName}</GlitchText>
            </h1>
            <HeroTaglineRotator lines={taglines} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/projects">
              <NeonButton size="lg" magnetic>
                <FolderGit2 className="h-4 w-4" />
                View Missions
              </NeonButton>
            </Link>
            <Link href="/terminal">
              <NeonButton size="lg" variant="ghost">
                <Terminal className="h-4 w-4" />
                Open Terminal
              </NeonButton>
            </Link>
            <Link href="/resume">
              <NeonButton size="lg" variant="ghost">
                <FileDown className="h-4 w-4" />
                Download Resume
              </NeonButton>
            </Link>
            {process.env.NODE_ENV === 'development' && (
              <Link href="/dev/kitchen-sink">
                <NeonButton size="sm" variant="ghost">
                  Kitchen Sink
                </NeonButton>
              </Link>
            )}
          </div>
        </div>

        <div className="mt-7 sm:mt-14">
          <HudPanel title="SYS//TELEMETRY" telemetry={profile.identity.languages.join(' · ')}>
            <HeroTelemetryStrip profile={profile} projectCount={projectCount} />
          </HudPanel>
        </div>
      </div>

      <div className="relative z-10 flex justify-center pb-5">
        <a
          href="#about"
          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.24em] text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)]"
        >
          <span>SCROLL TO ENGAGE</span>
          <ChevronDown className="h-4 w-4 text-[var(--accent-primary)]" />
        </a>
      </div>
    </section>
  );
}
