import Link from 'next/link';
import { loadProfile, loadProjects } from '@/content/loaders';
import { Chip, DataReadout, GaugeBar, HudPanel, NeonButton, SectionHeader } from '@/components/ui';
import { GlitchText, GridFloor, ScrambleText, Typewriter } from '@/components/fx';
import { ParallaxLayer, Reveal, StaggerGroup, StaggerItem } from '@/components/motion';

export default function HomePage() {
  const profile = loadProfile();
  const projects = loadProjects();

  return (
    <div className="mx-auto max-w-7xl space-y-24 px-4 py-12 sm:px-6 sm:py-20">
      <section id="hero" className="space-y-8">
        <div className="flex flex-wrap items-center gap-3">
          <Chip tone="accent">{profile.purpose.availabilityBadge}</Chip>
          <Chip>{profile.education.degree}</Chip>
        </div>

        <div className="space-y-4">
          <p className="font-mono text-xs tracking-[0.22em] text-[var(--accent-primary)] uppercase">
            SYS{'//'}USER {'//'} {profile.identity.alias}
          </p>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
            <GlitchText>{profile.identity.displayName}</GlitchText>
          </h1>
          <p className="max-w-2xl font-mono text-sm text-[var(--text-muted)] sm:text-base">
            <Typewriter text={profile.identity.oneLineBio} />
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link href="/projects">
            <NeonButton magnetic>Explore Projects</NeonButton>
          </Link>
          <Link href={profile.contact.links[1]?.url ?? '#'} target="_blank" rel="noreferrer">
            <NeonButton variant="ghost">Connect on LinkedIn</NeonButton>
          </Link>
          {process.env.NODE_ENV === 'development' && (
            <Link href="/dev/kitchen-sink">
              <NeonButton variant="ghost">Open Kitchen Sink</NeonButton>
            </Link>
          )}
        </div>

        <ParallaxLayer offsetY={16}>
          <HudPanel
            title="SYS//TELEMETRY"
            telemetry={`SEM_0${profile.education.currentSemester} · ${projects.length} PROJECTS`}
          >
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
        </ParallaxLayer>
      </section>

      <section id="about" className="scroll-mt-24">
        <Reveal>
          <SectionHeader
            index="01"
            codename="NEURAL_PROFILE"
            subtitle="About"
            description={profile.identity.bio}
          />
          <StaggerGroup className="grid gap-4 sm:grid-cols-3">
            {profile.skills.threeWords.map((word) => (
              <StaggerItem key={word}>
                <HudPanel title="TRAIT" telemetry="CORE">
                  <p className="font-mono text-lg font-bold tracking-wider text-[var(--accent-primary)] uppercase">
                    <ScrambleText text={word} />
                  </p>
                </HudPanel>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </Reveal>
      </section>

      <section id="skills" className="scroll-mt-24">
        <Reveal>
          <SectionHeader
            index="02"
            codename="SKILL_MATRIX"
            subtitle="Skills"
            description="Self-assessed capability baseline prior to Phase 5 project ingestion."
          />
          <HudPanel title="CAPABILITY // BASELINE" telemetry={`LEARNING: ${profile.skills.currentlyLearning.join(', ')}`}>
            <div className="grid gap-4 md:grid-cols-2">
              <GaugeBar
                label="Frontend"
                value={profile.skills.categoryLevels.frontend === 'Strong' ? 90 : 65}
                statusText={profile.skills.categoryLevels.frontend}
              />
              <GaugeBar
                label="Backend"
                value={profile.skills.categoryLevels.backend === 'Strong' ? 90 : 65}
                statusText={profile.skills.categoryLevels.backend}
              />
              <GaugeBar
                label="Cloud"
                value={profile.skills.categoryLevels.cloud === 'Strong' ? 88 : 65}
                statusText={profile.skills.categoryLevels.cloud}
              />
              <GaugeBar
                label="AI / ML"
                value={profile.skills.categoryLevels.aiml === 'Strong' ? 88 : 68}
                statusText={profile.skills.categoryLevels.aiml}
              />
            </div>
          </HudPanel>
        </Reveal>
      </section>

      <section id="projects" className="scroll-mt-24">
        <Reveal>
          <SectionHeader
            index="03"
            codename="MISSION_DATABASE"
            subtitle="Projects"
            description="Project ingestion and interactive showcase arrive in Phases 5–6."
          />
          <HudPanel title="DB // STATUS" telemetry="PHASE_5_PENDING">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-sm text-[var(--text-muted)]">
                Indexed projects: <span className="text-[var(--accent-primary)]">{projects.length}</span> (GitHub: @{profile.contact.links[0]?.username})
              </p>
              <Link href="/projects">
                <NeonButton size="sm" variant="ghost">
                  View Route Stub
                </NeonButton>
              </Link>
            </div>
          </HudPanel>
        </Reveal>
      </section>

      <GridFloor className="mt-8" />
    </div>
  );
}
