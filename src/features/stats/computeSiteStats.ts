import type { GithubStatRecord } from '@/content/loaders';
import type { Profile, ProjectFrontmatter, Semester } from '@/content/schemas';

export interface SiteStatsSummary {
  publicRepoCount: number;
  projectCount: number;
  flagshipCount: number;
  languageCount: number;
  languagesList: string[];
  uniqueTechCount: number;
  semesterEntriesCount: number;
}

export function computeSiteStats(input: {
  profile: Profile;
  projects: ProjectFrontmatter[];
  githubStats: Record<string, GithubStatRecord>;
  semesters: Semester[];
}): SiteStatsSummary {
  const { profile, projects, githubStats, semesters } = input;

  const repoRecords = Object.values(githubStats);
  const languageSet = new Set<string>(profile.skills.languages);
  for (const repo of repoRecords) {
    if (repo.primaryLanguage) {
      languageSet.add(repo.primaryLanguage);
    }
  }

  const techSet = new Set<string>();
  for (const project of projects) {
    for (const s of project.stack) {
      techSet.add(s);
    }
  }

  let semesterEntriesCount = 0;
  for (const sem of semesters) {
    semesterEntriesCount += sem.courses.length + sem.labs.length + sem.miniProjects.length;
  }

  const languagesList = Array.from(languageSet).sort((a, b) => a.localeCompare(b));

  return {
    publicRepoCount: repoRecords.length,
    projectCount: projects.length,
    flagshipCount: projects.filter((p) => p.tier === 'FLAGSHIP').length,
    languageCount: languagesList.length,
    languagesList,
    uniqueTechCount: techSet.size,
    semesterEntriesCount,
  };
}
