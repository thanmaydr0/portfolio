import { z } from 'zod';

export const SocialLinkSchema = z.object({
  platform: z.enum([
    'github',
    'linkedin',
    'leetcode',
    'x',
    'instagram',
    'codeforces',
    'kaggle',
    'hackerrank',
    'blog',
    'email',
    'other',
  ]),
  label: z.string().min(1),
  url: z.string().min(1),
  username: z.string().optional(),
});

export const SkillLevelSchema = z.enum(['Learning', 'Comfortable', 'Strong']);

export const SkillSchema = z.object({
  name: z.string().min(1),
  category: z.enum([
    'languages',
    'frontend',
    'backend',
    'aiml',
    'databases',
    'devtools',
    'cloud',
    'other',
  ]),
  level: SkillLevelSchema,
  featured: z.boolean().default(false),
});

export const AchievementSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().optional(),
  kind: z.enum(['certification', 'hackathon', 'competition', 'award', 'club', 'other']),
  url: z.string().url().optional(),
  credentialId: z.string().optional(),
  summary: z.string().optional(),
});

export const AchievementsFileSchema = z.object({
  status: z.enum(['complete', 'pending_upload']).default('complete'),
  items: z.array(AchievementSchema),
});

export const SemesterLabSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1),
  stack: z.array(z.string()).default([]),
  repo: z.string().url().nullable().optional(),
});

export const SemesterMiniProjectSchema = z.object({
  slug: z.string().optional(),
  title: z.string().min(1),
  summary: z.string().min(1),
  stack: z.array(z.string()).default([]),
  repo: z.string().url().nullable().optional(),
});

export const SemesterSchema = z.object({
  semester: z.number().int().min(1).max(8),
  code: z.string().min(1),
  title: z.string().min(1),
  period: z.string().optional(),
  status: z.enum(['scanned', 'not_found_on_disk']).default('scanned'),
  courses: z.array(z.string()).default([]),
  labs: z.array(SemesterLabSchema).default([]),
  miniProjects: z.array(SemesterMiniProjectSchema).default([]),
  highlights: z.array(z.string()).default([]),
});

export const ProjectGalleryItemSchema = z.object({
  src: z.string().min(1),
  avif: z.string().optional(),
  alt: z.string().min(1),
  blurDataUrl: z.string().optional(),
});

export const ProjectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  codename: z.string().min(1),
  tier: z.enum(['FLAGSHIP', 'SECONDARY', 'ARCHIVE']),
  semester: z.number().int().min(1).max(8),
  dates: z.object({
    created: z.string().min(4),
    updated: z.string().min(4),
  }),
  tagline: z.string().min(1),
  summary: z.string().min(1),
  domains: z.array(z.string()).min(1),
  stack: z.array(z.string()).min(1),
  tags: z.array(z.string()).min(1),
  role: z.string().min(1),
  status: z.enum(['live', 'shipped', 'prototype', 'archived']),
  featured: z.boolean().default(false),
  repo: z.string().url().nullable().default(null),
  demo: z.string().url().nullable().default(null),
  cover: z.string().min(1),
  coverAvif: z.string().min(1),
  coverSm: z.string().min(1),
  blurDataUrl: z.string().min(1),
  gallery: z.array(ProjectGalleryItemSchema).default([]),
  verifiedMetrics: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  highlights: z.array(z.string()).default([]),
});

export const ProfileSchema = z.object({
  identity: z.object({
    displayName: z.string().min(1),
    alias: z.string().min(1),
    showFullLegalName: z.boolean(),
    location: z.string().nullable(),
    timezone: z.string().nullable(),
    showLocationAndTimezone: z.boolean(),
    languages: z.array(z.string().min(1)).min(1),
    avatarType: z.enum(['photo', 'cyberpunk_svg', 'none']),
    avatarPath: z.string().nullable(),
    oneLineBio: z.string().min(1),
    bio: z.string().min(1),
  }),
  purpose: z.object({
    goals: z.array(z.string().min(1)).min(1),
    targetRoles: z.array(z.string().min(1)).min(1),
    availabilityBadge: z.string().min(1),
    workPreference: z.string().min(1),
    primaryAudience: z.string().min(1),
    primaryAction: z.string().min(1),
  }),
  education: z.object({
    institution: z.string().min(1),
    degree: z.string().min(1),
    currentSemester: z.number().int().min(1).max(8),
    expectedGraduationYear: z.number().int().min(2024).max(2035),
    showCgpa: z.boolean(),
    clubs: z.array(z.string()),
  }),
  skills: z.object({
    languages: z.array(z.string().min(1)),
    categoryLevels: z.object({
      frontend: SkillLevelSchema,
      backend: SkillLevelSchema,
      aiml: SkillLevelSchema,
      databases: SkillLevelSchema,
      cloud: SkillLevelSchema,
    }),
    items: z.array(SkillSchema).default([]),
    threeWords: z.array(z.string().min(1)).length(3),
    currentlyLearning: z.array(z.string().min(1)),
    hobbies: z.array(z.string().min(1)),
    notInterestedIn: z.array(z.string().min(1)),
  }),
  design: z.object({
    reference: z.string().min(1),
    defaultTheme: z.enum(['NEON-DUSK', 'AMBER-RAIN', 'TOXIC-GRID', 'RED-SHIFT']),
    displayFont: z.string().min(1),
    monoFont: z.string().min(1),
    animationIntensity: z.enum(['cinematic_maximum', 'balanced', 'subtle']),
    soundDefault: z.enum(['none', 'optional_off', 'on']),
    terminalAndEasterEggs: z.boolean(),
    toneOfVoice: z.string().min(1),
  }),
  contact: z.object({
    email: z.string().email(),
    showPhone: z.boolean(),
    contactFormProvider: z.enum(['formspree', 'web3forms', 'emailjs', 'mailto']),
    resumePath: z.string().nullable(),
    domainName: z.string().nullable(),
    links: z.array(SocialLinkSchema).min(1),
  }),
  sections: z.array(
    z.object({
      id: z.string().min(1),
      index: z.string().min(1),
      codename: z.string().min(1),
      subtitle: z.string().min(1),
      href: z.string().min(1),
    }),
  ),
});

export type SocialLink = z.infer<typeof SocialLinkSchema>;
export type SkillLevel = z.infer<typeof SkillLevelSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Achievement = z.infer<typeof AchievementSchema>;
export type AchievementsFile = z.infer<typeof AchievementsFileSchema>;
export type Semester = z.infer<typeof SemesterSchema>;
export type ProjectFrontmatter = z.infer<typeof ProjectSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
