import { loadProfile, loadProjectListItems } from '@/content/loaders';
import { GaugeBar, HudPanel, SectionHeader } from '@/components/ui';
import { GridFloor, ScrambleText } from '@/components/fx';
import { Reveal, StaggerGroup, StaggerItem } from '@/components/motion';
import { HeroSection } from '@/components/sections/HeroSection';
import { MissionDatabaseSection } from '@/components/sections/MissionDatabaseSection';

export default function HomePage() {
  const profile = loadProfile();
  const projectItems = loadProjectListItems();

  return (
    <div>
      <HeroSection profile={profile} projectCount={projectItems.length} />

      <div className="mx-auto max-w-7xl space-y-24 px-4 py-16 sm:px-6 sm:py-24">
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
              description="Verified self-assessed baseline ahead of Phase 7 interactive matrix."
            />
            <HudPanel
              title="CAPABILITY // BASELINE"
              telemetry={`LEARNING: ${profile.skills.currentlyLearning.join(', ')}`}
            >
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

        <MissionDatabaseSection items={projectItems} />

        <GridFloor className="mt-8" />
      </div>
    </div>
  );
}
