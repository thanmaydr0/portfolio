import fs from 'node:fs';
import path from 'node:path';
import {
  AchievementsFileSchema,
  ProfileSchema,
  ProjectSchema,
  SemesterSchema,
} from '../src/content/schemas';
import { parseMdxFrontmatter } from '../src/content/loaders';

const CONTENT_DIR = path.join(process.cwd(), 'content');

function formatZodIssues(issues: { path: (string | number)[]; message: string }[]): string {
  return issues
    .map((issue) => `  - ${issue.path.length ? issue.path.join('.') : '<root>'}: ${issue.message}`)
    .join('\n');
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

  // 2. Validate achievements.json (optional until Phase 5/9)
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

  // 4. Validate projects/*.mdx
  const projectsDir = path.join(CONTENT_DIR, 'projects');
  let projectCount = 0;
  if (fs.existsSync(projectsDir)) {
    const files = fs.readdirSync(projectsDir).filter((f) => f.endsWith('.mdx') || f.endsWith('.md'));
    projectCount = files.length;
    for (const file of files) {
      const fullPath = path.join(projectsDir, file);
      try {
        const raw = fs.readFileSync(fullPath, 'utf8');
        const { data } = parseMdxFrontmatter(raw);
        const res = ProjectSchema.safeParse(data);
        if (!res.success) {
          errors.push(
            `content/projects/${file} validation failed:\n${formatZodIssues(res.error.issues)}`,
          );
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
