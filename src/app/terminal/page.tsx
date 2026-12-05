import type { Metadata } from 'next';
import Link from 'next/link';
import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjects,
  loadSemesters,
} from '@/content/loaders';
import { NeonButton, SectionHeader } from '@/components/ui';
import { computeSiteStats } from '@/features/stats/computeSiteStats';
import { TerminalShell } from '@/features/terminal/TerminalShell';
import type { TerminalContextData } from '@/features/terminal/virtualFs';

export const metadata: Metadata = {
  title: 'Root Shell // Terminal',
  description:
    'Interactive command-line shell to browse projects, semester logs, skills, themes, and easter eggs.',
};

export default function TerminalPage() {
  const profile = loadProfile();
  const projects = loadProjects().map((p) => p.frontmatter);
  const githubStats = loadGithubStats();
  const semesters = loadSemesters();
  const achievements = loadAchievements();
  const siteStats = computeSiteStats({ profile, projects, githubStats, semesters });

  const data: TerminalContextData = {
    profile,
    projects,
    githubStats,
    semesters,
    achievements,
    repoCount: siteStats.publicRepoCount,
    languageCount: siteStats.languageCount,
    languagesList: siteStats.languagesList,
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          index=">_"
          codename="ROOT_SHELL"
          subtitle="Interactive Terminal"
          description="Explore projects, semesters, skills, themes, and Web Audio controls from the command line."
          className="mb-0"
        />
        <div className="flex flex-wrap gap-2">
          <Link href="/credits">
            <NeonButton size="sm" variant="ghost">
              View Credits
            </NeonButton>
          </Link>
          <Link href="/">
            <NeonButton size="sm" variant="ghost">
              Return Home
            </NeonButton>
          </Link>
        </div>
      </div>

      <TerminalShell data={data} mode="page" />
    </div>
  );
}
