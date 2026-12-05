import Link from 'next/link';
import { loadProfile } from '@/content/loaders';
import { Chip, DataReadout, HudPanel, NeonButton, SectionHeader } from '@/components/ui';
import { GlitchText, GridFloor, Typewriter } from '@/components/fx';

export default function HomePage() {
  const profile = loadProfile();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20">
      <section id="hero" className="space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone="accent">{profile.purpose.availabilityBadge}</Chip>
          <Chip>{profile.education.degree}</Chip>
        </div>

        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.22em] text-[var(--accent-primary)] uppercase">
            SYS//USER // {profile.identity.alias}
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            <GlitchText>{profile.identity.displayName}</GlitchText>
          </h1>
          <p className="max-w-2xl font-mono text-sm text-[var(--text-muted)] sm:text-base">
            <Typewriter text={profile.identity.oneLineBio} />
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href={profile.contact.links[0]?.url ?? '#'} target="_blank" rel="noreferrer">
            <NeonButton magnetic>Explore GitHub</NeonButton>
          </Link>
          {process.env.NODE_ENV === 'development' && (
            <Link href="/dev/kitchen-sink">
              <NeonButton variant="ghost">Open Kitchen Sink</NeonButton>
            </Link>
          )}
        </div>

        <HudPanel title="SYS//TELEMETRY" telemetry={`SEM_0${profile.education.currentSemester}`}>
          <SectionHeader
            index="00"
            codename="SYSTEM_READY"
            subtitle="Design System Scaffolded"
            description="Phase 2 foundation online. Full 3D hero, motion choreography, and project database arrive in Phases 3–6."
          />
          <div className="grid gap-3 sm:grid-cols-3">
            <DataReadout label="Institution" value={profile.education.institution} />
            <DataReadout
              label="Target Roles"
              value={profile.purpose.targetRoles.slice(0, 3).join(' · ')}
              accent
            />
            <DataReadout label="Work Mode" value={profile.purpose.workPreference} />
          </div>
        </HudPanel>
      </section>

      <GridFloor className="mt-12" />
    </div>
  );
}
