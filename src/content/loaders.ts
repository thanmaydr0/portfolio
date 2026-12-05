import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  AchievementsFileSchema,
  ProfileSchema,
  ProjectSchema,
  SemesterSchema,
  type AchievementsFile,
  type Profile,
  type ProjectFrontmatter,
  type Semester,
} from './schemas';

const CONTENT_ROOT = path.join(process.cwd(), 'content');

export const REQUIRED_PROJECT_SECTIONS = [
  'Briefing',
  'Architecture',
  'Build Log',
  'Challenges',
  'Outcome',
  'Next Steps',
] as const;

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as unknown;
}

export function parseMdxFrontmatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const parsed = matter(raw);
  return {
    data: parsed.data as Record<string, unknown>,
    content: parsed.content,
  };
}

export function validateProjectBodySections(body: string): string[] {
  const missing: string[] = [];
  for (const heading of REQUIRED_PROJECT_SECTIONS) {
    const pattern = new RegExp(`^##\\s+${heading}\\b`, 'm');
    if (!pattern.test(body)) {
      missing.push(heading);
    }
  }
  return missing;
}

export function loadProfile(contentDir = CONTENT_ROOT): Profile {
  const filePath = path.join(contentDir, 'profile.json');
  const parsed = ProfileSchema.safeParse(readJsonFile(filePath));
  if (!parsed.success) {
    throw new Error(`Invalid profile.json: ${parsed.error.message}`);
  }
  return parsed.data;
}

export function loadAchievements(contentDir = CONTENT_ROOT): AchievementsFile {
  const filePath = path.join(contentDir, 'achievements.json');
  if (!fs.existsSync(filePath)) {
    return { status: 'pending_upload', items: [] };
  }
  const parsed = AchievementsFileSchema.safeParse(readJsonFile(filePath));
  if (!parsed.success) {
    throw new Error(`Invalid achievements.json: ${parsed.error.message}`);
  }
  return parsed.data;
}

export function loadSemesters(contentDir = CONTENT_ROOT): Semester[] {
  const dirPath = path.join(contentDir, 'semesters');
  if (!fs.existsSync(dirPath)) return [];

  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.json'))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  return files.map((file) => {
    const fullPath = path.join(dirPath, file);
    const parsed = SemesterSchema.safeParse(readJsonFile(fullPath));
    if (!parsed.success) {
      throw new Error(`Invalid semester file (${file}): ${parsed.error.message}`);
    }
    return parsed.data;
  });
}

export interface LoadedProject {
  frontmatter: ProjectFrontmatter;
  body: string;
}

const TIER_WEIGHT: Record<ProjectFrontmatter['tier'], number> = {
  FLAGSHIP: 0,
  SECONDARY: 1,
  ARCHIVE: 2,
};

export function loadProjects(contentDir = CONTENT_ROOT): LoadedProject[] {
  const dirPath = path.join(contentDir, 'projects');
  if (!fs.existsSync(dirPath)) return [];

  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
    .sort();

  const items = files.map((file) => {
    const fullPath = path.join(dirPath, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = parseMdxFrontmatter(raw);
    const parsed = ProjectSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(`Invalid project file (${file}): ${parsed.error.message}`);
    }
    return { frontmatter: parsed.data, body: content };
  });

  return items.sort((a, b) => {
    const tierDiff = TIER_WEIGHT[a.frontmatter.tier] - TIER_WEIGHT[b.frontmatter.tier];
    if (tierDiff !== 0) return tierDiff;
    return b.frontmatter.dates.updated.localeCompare(a.frontmatter.dates.updated);
  });
}

export interface GithubStatRecord {
  fullName: string;
  stars: number;
  forks: number;
  pushedAt: string;
  primaryLanguage: string | null;
}

export function loadGithubStats(contentDir = CONTENT_ROOT): Record<string, GithubStatRecord> {
  const filePath = path.join(contentDir, 'github-stats.json');
  if (!fs.existsSync(filePath)) return {};
  try {
    return readJsonFile(filePath) as Record<string, GithubStatRecord>;
  } catch {
    return {};
  }
}

export function loadProjectListItems(contentDir = CONTENT_ROOT): Array<{
  frontmatter: ProjectFrontmatter;
  stats: GithubStatRecord | null;
}> {
  const projects = loadProjects(contentDir);
  const statsMap = loadGithubStats(contentDir);
  return projects.map((p) => ({
    frontmatter: p.frontmatter,
    stats: p.frontmatter.repo ? (statsMap[p.frontmatter.repo] ?? null) : null,
  }));
}

export function loadProjectBySlug(
  slug: string,
  contentDir = CONTENT_ROOT,
): (LoadedProject & { stats: GithubStatRecord | null }) | null {
  const projects = loadProjects(contentDir);
  const found = projects.find((p) => p.frontmatter.slug === slug);
  if (!found) return null;
  const statsMap = loadGithubStats(contentDir);
  return {
    ...found,
    stats: found.frontmatter.repo ? (statsMap[found.frontmatter.repo] ?? null) : null,
  };
}

export function loadAdjacentProjects(
  slug: string,
  contentDir = CONTENT_ROOT,
): { prev: ProjectFrontmatter | null; next: ProjectFrontmatter | null } {
  const projects = loadProjects(contentDir);
  const idx = projects.findIndex((p) => p.frontmatter.slug === slug);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? (projects[idx - 1]?.frontmatter ?? null) : null,
    next: idx < projects.length - 1 ? (projects[idx + 1]?.frontmatter ?? null) : null,
  };
}

export function loadRelatedProjects(
  current: ProjectFrontmatter,
  limit = 3,
  contentDir = CONTENT_ROOT,
): ProjectFrontmatter[] {
  const others = loadProjects(contentDir)
    .map((p) => p.frontmatter)
    .filter((p) => p.slug !== current.slug);

  const scored = others.map((candidate) => {
    const sharedDomains = candidate.domains.filter((d) => current.domains.includes(d)).length;
    const sharedStack = candidate.stack.filter((s) => current.stack.includes(s)).length;
    const sameTier = candidate.tier === current.tier ? 1 : 0;
    return { candidate, score: sharedDomains * 3 + sharedStack * 2 + sameTier };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.candidate);
}
