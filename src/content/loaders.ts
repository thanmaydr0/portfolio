import fs from 'node:fs';
import path from 'node:path';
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

function readJsonFile(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as unknown;
}

/**
 * Parse YAML-like frontmatter from an MDX file without external runtime dependencies.
 * Supports strings, numbers, booleans, inline arrays, and simple block lists.
 */
export function parseMdxFrontmatter(raw: string): {
  data: Record<string, unknown>;
  content: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) {
    throw new Error('Missing YAML frontmatter block delimited by ---');
  }

  const frontmatterBlock = match[1] ?? '';
  const content = match[2] ?? '';
  const data: Record<string, unknown> = {};
  const lines = frontmatterBlock.split(/\r?\n/);

  let currentListKey: string | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    if (trimmed.startsWith('- ') && currentListKey) {
      const arr = (data[currentListKey] as unknown[]) ?? [];
      arr.push(parseScalar(trimmed.slice(2).trim()));
      data[currentListKey] = arr;
      continue;
    }

    currentListKey = null;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) continue;

    const key = trimmed.slice(0, colonIdx).trim();
    const rawValue = trimmed.slice(colonIdx + 1).trim();

    if (rawValue === '') {
      data[key] = [];
      currentListKey = key;
    } else if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      const inner = rawValue.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(',').map((item) => parseScalar(item.trim()))
        : [];
    } else {
      data[key] = parseScalar(rawValue);
    }
  }

  return { data, content };
}

function parseScalar(value: string): unknown {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (value === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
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
    .sort();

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

export function loadProjects(contentDir = CONTENT_ROOT): LoadedProject[] {
  const dirPath = path.join(contentDir, 'projects');
  if (!fs.existsSync(dirPath)) return [];

  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'))
    .sort();

  return files.map((file) => {
    const fullPath = path.join(dirPath, file);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = parseMdxFrontmatter(raw);
    const parsed = ProjectSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error(`Invalid project file (${file}): ${parsed.error.message}`);
    }
    return { frontmatter: parsed.data, body: content };
  });
}
