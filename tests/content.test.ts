import { describe, expect, it } from 'vitest';
import {
  AchievementsFileSchema,
  ProfileSchema,
  ProjectSchema,
  SemesterSchema,
  SocialLinkSchema,
} from '@/content/schemas';
import { loadProfile, parseMdxFrontmatter } from '@/content/loaders';

describe('content schemas & loaders', () => {
  it('loads and validates content/profile.json', () => {
    const profile = loadProfile();
    expect(profile.identity.displayName).toBe('Thanmay D R');
    expect(profile.design.defaultTheme).toBe('RED-SHIFT');
    expect(ProfileSchema.safeParse(profile).success).toBe(true);
  });

  it('validates ProjectSchema and MDX frontmatter parsing', () => {
    const sampleMdx = `---
slug: "neural-scanner"
title: "Neural Scanner"
tagline: "Real-time packet visualizer"
summary: "Built for network telemetry."
semester: 5
year: 2026
featured: true
status: "live"
domains: ["Full-Stack", "Cybersecurity"]
stack: ["TypeScript", "Next.js"]
---
# Case Study Body`;

    const { data, content } = parseMdxFrontmatter(sampleMdx);
    const parsed = ProjectSchema.safeParse(data);
    expect(parsed.success).toBe(true);
    expect(content.trim()).toBe('# Case Study Body');
  });

  it('validates SemesterSchema, AchievementsFileSchema, and SocialLinkSchema', () => {
    expect(
      SemesterSchema.safeParse({
        semester: 5,
        code: 'SEM_05',
        title: 'Fifth Semester',
        projects: [{ slug: 'demo', title: 'Demo Project', kind: 'project' }],
      }).success,
    ).toBe(true);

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
