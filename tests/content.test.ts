import { describe, expect, it } from 'vitest';
import {
  AchievementsFileSchema,
  ProfileSchema,
  ProjectSchema,
  SemesterSchema,
  SocialLinkSchema,
} from '@/content/schemas';
import {
  loadProfile,
  loadProjects,
  loadSemesters,
  parseMdxFrontmatter,
  validateProjectBodySections,
} from '@/content/loaders';

describe('content schemas & loaders', () => {
  it('loads and validates content/profile.json', () => {
    const profile = loadProfile();
    expect(profile.identity.displayName).toBe('Thanmay D R');
    expect(profile.design.defaultTheme).toBe('RED-SHIFT');
    expect(ProfileSchema.safeParse(profile).success).toBe(true);
  });

  it('loads all 24 curated projects with valid schemas and required MDX sections', () => {
    const projects = loadProjects();
    expect(projects.length).toBe(24);
    expect(projects.filter((p) => p.frontmatter.tier === 'FLAGSHIP').length).toBe(6);
    expect(projects.filter((p) => p.frontmatter.tier === 'SECONDARY').length).toBe(8);
    expect(projects.filter((p) => p.frontmatter.tier === 'ARCHIVE').length).toBe(10);

    for (const proj of projects) {
      expect(ProjectSchema.safeParse(proj.frontmatter).success).toBe(true);
      expect(validateProjectBodySections(proj.body)).toEqual([]);
    }
  });

  it('loads all semester JSON files cleanly', () => {
    const semesters = loadSemesters();
    expect(semesters.length).toBe(3);
    for (const sem of semesters) {
      expect(SemesterSchema.safeParse(sem).success).toBe(true);
    }
  });

  it('validates ProjectSchema and MDX frontmatter parsing for nested objects', () => {
    const sampleMdx = `---
slug: "neural-scanner"
title: "Neural Scanner"
codename: "MSN-99 // SCAN"
tier: "FLAGSHIP"
semester: 5
dates:
  created: "2026-08-01"
  updated: "2026-08-15"
tagline: "Real-time packet visualizer"
summary: "Built for network telemetry."
domains: ["Full-Stack", "Cybersecurity"]
stack: ["TypeScript", "Next.js"]
tags: ["telemetry"]
role: "Solo Creator"
status: "live"
featured: true
repo: null
demo: null
cover: "/media/projects/soundask/cover.webp"
coverAvif: "/media/projects/soundask/cover.avif"
coverSm: "/media/projects/soundask/cover-sm.webp"
blurDataUrl: "data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA="
gallery: []
verifiedMetrics: []
highlights: ["Sample"]
---
## Briefing

Body`;

    const { data, content } = parseMdxFrontmatter(sampleMdx);
    const parsed = ProjectSchema.safeParse(data);
    expect(parsed.success).toBe(true);
    expect(content.trim()).toContain('## Briefing');
  });

  it('validates AchievementsFileSchema and SocialLinkSchema', () => {
    expect(
      AchievementsFileSchema.safeParse({
        status: 'pending_upload',
        items: [],
      }).success,
    ).toBe(true);

    expect(
      SocialLinkSchema.safeParse({
        platform: 'github',
        label: 'GitHub',
        url: 'https://github.com/thanmaydr0',
        username: 'thanmaydr0',
      }).success,
    ).toBe(true);
  });
});
