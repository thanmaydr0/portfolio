import fs from 'node:fs';
import path from 'node:path';
import {
  AchievementsFileSchema,
  ProfileSchema,
  ProjectSchema,
  SemesterSchema,
} from '../src/content/schemas';
import { parseMdxFrontmatter, validateProjectBodySections } from '../src/content/loaders';

const ROOT_DIR = process.cwd();
const CONTENT_DIR = path.join(ROOT_DIR, 'content');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');

function formatZodIssues(issues: { path: (string | number)[]; message: string }[]): string {
  return issues
    .map((issue) => `  - ${issue.path.length ? issue.path.join('.') : '<root>'}: ${issue.message}`)
    .join('\n');
}

function publicAssetExists(publicUrl: string): boolean {
  const rel = publicUrl.replace(/^\/+/, '');
  return fs.existsSync(path.join(PUBLIC_DIR, rel));
}

function main(): void {
  const errors: string[] = [];

  // 1. Validate profile.json (required)
  const profilePath = path.join(CONTENT_DIR, 'profile.json');
  if (!fs.existsSync(profilePath)) {
    errors.push(`Missing required file: ${profilePath}`);
  } else {
    try {
      const raw = JSON.parse(fs.readFileSync(profilePath, 'utf8')) as unknown;
      const res = ProfileSchema.safeParse(raw);
      if (!res.success) {
        errors.push(`content/profile.json validation failed:\n${formatZodIssues(res.error.issues)}`);
      }
    } catch (err) {
      errors.push(`content/profile.json parse error: ${(err as Error).message}`);
    }
  }

  // 2. Validate achievements.json (optional)
  const achievementsPath = path.join(CONTENT_DIR, 'achievements.json');
  if (fs.existsSync(achievementsPath)) {
    try {
      const raw = JSON.parse(fs.readFileSync(achievementsPath, 'utf8')) as unknown;
      const res = AchievementsFileSchema.safeParse(raw);
      if (!res.success) {
        errors.push(
          `content/achievements.json validation failed:\n${formatZodIssues(res.error.issues)}`,
        );
      }
    } catch (err) {
      errors.push(`content/achievements.json parse error: ${(err as Error).message}`);
    }
  }

  // 3. Validate semesters/*.json
  const semestersDir = path.join(CONTENT_DIR, 'semesters');
  let semesterCount = 0;
  if (fs.existsSync(semestersDir)) {
    const files = fs.readdirSync(semestersDir).filter((f) => f.endsWith('.json'));
    semesterCount = files.length;
    for (const file of files) {
      const fullPath = path.join(semestersDir, file);
      try {
        const raw = JSON.parse(fs.readFileSync(fullPath, 'utf8')) as unknown;
        const res = SemesterSchema.safeParse(raw);
        if (!res.success) {
          errors.push(
            `content/semesters/${file} validation failed:\n${formatZodIssues(res.error.issues)}`,
          );
        }
      } catch (err) {
        errors.push(`content/semesters/${file} parse error: ${(err as Error).message}`);
      }
    }
  }

  // 4. Validate projects/*.mdx (schema + required body sections + media files exist)
  const projectsDir = path.join(CONTENT_DIR, 'projects');
  const seenSlugs = new Set<string>();
  let projectCount = 0;

  if (fs.existsSync(projectsDir)) {
    const files = fs
      .readdirSync(projectsDir)
      .filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));
    projectCount = files.length;

    for (const file of files) {
      const fullPath = path.join(projectsDir, file);
      try {
        const raw = fs.readFileSync(fullPath, 'utf8');
        const { data, content } = parseMdxFrontmatter(raw);
        const res = ProjectSchema.safeParse(data);
        if (!res.success) {
          errors.push(
            `content/projects/${file} validation failed:\n${formatZodIssues(res.error.issues)}`,
          );
          continue;
        }

        const fm = res.data;
        if (seenSlugs.has(fm.slug)) {
          errors.push(`content/projects/${file}: duplicate slug "${fm.slug}"`);
        }
        seenSlugs.add(fm.slug);

        const missingSections = validateProjectBodySections(content);
        if (missingSections.length > 0) {
          errors.push(
            `content/projects/${file}: missing required MDX section(s): ${missingSections.join(', ')}`,
          );
        }

        for (const assetUrl of [fm.cover, fm.coverAvif, fm.coverSm]) {
          if (!publicAssetExists(assetUrl)) {
            errors.push(`content/projects/${file}: missing media asset on disk: public${assetUrl}`);
          }
        }
        for (const item of fm.gallery) {
          if (!publicAssetExists(item.src)) {
            errors.push(`content/projects/${file}: missing gallery asset on disk: public${item.src}`);
          }
          if (item.avif && !publicAssetExists(item.avif)) {
            errors.push(
              `content/projects/${file}: missing gallery AVIF asset on disk: public${item.avif}`,
            );
          }
        }
      } catch (err) {
        errors.push(`content/projects/${file} parse error: ${(err as Error).message}`);
      }
    }
  }

  if (errors.length > 0) {
    console.error('CONTENT CHECK FAILED:\n');
    console.error(errors.join('\n\n'));
    process.exit(1);
  }

  console.log(
    `CONTENT CHECK PASSED (profile.json OK, ${semesterCount} semesters, ${projectCount} projects).`,
  );
}

main();
