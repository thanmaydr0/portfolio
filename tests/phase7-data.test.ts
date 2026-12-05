import { describe, expect, it } from 'vitest';
import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjectListItems,
  loadSemesters,
} from '@/content/loaders';
import { buildSkillGraph } from '@/features/skills/buildSkillGraph';
import { computeSiteStats } from '@/features/stats/computeSiteStats';

describe('Phase 7 personal sections data derivation', () => {
  const profile = loadProfile();
  const projects = loadProjectListItems().map((i) => i.frontmatter);
  const githubStats = loadGithubStats();
  const semesters = loadSemesters();
  const achievements = loadAchievements();

  it('computes site stats strictly from repository and content files', () => {
    const stats = computeSiteStats({ profile, projects, githubStats, semesters });

    expect(stats.publicRepoCount).toBe(Object.keys(githubStats).length);
    expect(stats.projectCount).toBe(projects.length);
    expect(stats.flagshipCount).toBe(6);
    expect(stats.languageCount).toBeGreaterThanOrEqual(profile.skills.languages.length);
    expect(stats.uniqueTechCount).toBeGreaterThan(20);
  });

  it('builds Neural Skill Graph with honest levels and project-grounded edges', () => {
    const graph = buildSkillGraph({ profile, projects, semesters });
    const byId = new Map(graph.nodes.map((n) => [n.id, n]));

    const react = byId.get('react');
    const python = byId.get('python');
    const security = byId.get('cybersecurity');
    const cpp = byId.get('cpp');

    expect(react?.level).toBe('Strong');
    expect(python?.level).toBe('Comfortable');
    expect(security?.level).toBe('Learning');

    expect((react?.radius ?? 0) > (python?.radius ?? 0)).toBe(true);
    expect((python?.radius ?? 0) > (security?.radius ?? 0)).toBe(true);
    expect(graph.edges.length).toBeGreaterThan(10);
    expect(cpp?.labs.length).toBeGreaterThan(0);
  });

  it('loads only real achievements and marks pending certificates honestly', () => {
    expect(achievements.status).toBe('pending_upload');
    expect(achievements.items.some((i) => i.id === 'cmrit-art-club')).toBe(true);
  });
});
