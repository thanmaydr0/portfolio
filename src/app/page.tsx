import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjectListItems,
  loadSemesters,
} from '@/content/loaders';
import { GridFloor } from '@/components/fx';
import { HeroSection } from '@/components/sections/HeroSection';
import { MissionDatabaseSection } from '@/components/sections/MissionDatabaseSection';
import { AboutSection } from '@/features/about/AboutSection';
import { StatsStrip } from '@/features/stats/StatsStrip';
import { computeSiteStats } from '@/features/stats/computeSiteStats';
import { SkillsSection } from '@/features/skills/SkillsSection';
import { buildSkillGraph } from '@/features/skills/buildSkillGraph';
import { TimelineSection } from '@/features/timeline/TimelineSection';
import { TrophyRoomSection } from '@/features/achievements/TrophyRoomSection';
import { ContactSection } from '@/features/contact/ContactSection';

export default function HomePage() {
  const profile = loadProfile();
  const projectItems = loadProjectListItems();
  const projects = projectItems.map((i) => i.frontmatter);
  const githubStats = loadGithubStats();
  const semesters = loadSemesters();
  const achievements = loadAchievements();

  const siteStats = computeSiteStats({
    profile,
    projects,
    githubStats,
    semesters,
  });

  const skillGraph = buildSkillGraph({
    profile,
    projects,
    semesters,
  });

  return (
    <div>
      <HeroSection profile={profile} projectCount={projectItems.length} />

      <div className="mx-auto max-w-7xl space-y-24 px-4 py-16 sm:px-6 sm:py-24">
        <StatsStrip stats={siteStats} />

        <AboutSection profile={profile} />

        <SkillsSection graph={skillGraph} />

        <MissionDatabaseSection items={projectItems} />

        <TimelineSection profile={profile} semesters={semesters} />

        <TrophyRoomSection achievements={achievements} />

        <ContactSection profile={profile} />

        <GridFloor className="mt-8" />
      </div>
    </div>
  );
}
