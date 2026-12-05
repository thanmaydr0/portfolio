import fs from 'node:fs';
import path from 'node:path';
import type { RawGithubOutput, RawGithubRepo } from './ingest-github';
import type { LocalFolderScan, LocalScanOutput } from './scan-local';

export interface MatchedProjectEntry {
  matchType: 'git-remote' | 'name-similarity';
  confidence: number;
  repo: RawGithubRepo;
  local: LocalFolderScan;
}

export interface MatchedOutput {
  generatedAt: string;
  matched: MatchedProjectEntry[];
  githubOnly: RawGithubRepo[];
  localOnlyBySemester: Record<number, LocalFolderScan[]>;
}

const RAW_DIR = path.join(process.cwd(), 'content', '_raw');
const GITHUB_PATH = path.join(RAW_DIR, 'github.json');
const LOCAL_PATH = path.join(RAW_DIR, 'local-scan.json');
const OUT_PATH = path.join(RAW_DIR, 'matched.json');

function normalizeRepoSlugFromUrl(url: string | null): string | null {
  if (!url) return null;
  const cleaned = url
    .trim()
    .replace(/\.git$/i, '')
    .replace(/^git@github\.com:/i, 'https://github.com/');
  const match = cleaned.match(/github\.com\/([^/]+\/[^/]+)$/i);
  return match?.[1]?.toLowerCase() ?? null;
}

function normalizeName(name: string): string {
  const leaf = name.includes('/') ? (name.split('/').pop() ?? name) : name;
  return leaf.toLowerCase().replace(/[^a-z0-9]/g, '');
}

function bigrams(str: string): Set<string> {
  const set = new Set<string>();
  for (let i = 0; i < str.length - 1; i++) {
    set.add(str.slice(i, i + 2));
  }
  return set;
}

function nameSimilarity(a: string, b: string): number {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (Math.min(na.length, nb.length) >= 5 && (na.includes(nb) || nb.includes(na))) {
    return Math.min(na.length, nb.length) / Math.max(na.length, nb.length);
  }
  const ba = bigrams(na);
  const bb = bigrams(nb);
  if (ba.size === 0 || bb.size === 0) return 0;
  let overlap = 0;
  for (const gram of ba) {
    if (bb.has(gram)) overlap += 1;
  }
  return (2 * overlap) / (ba.size + bb.size);
}

export function matchProjects(): MatchedOutput {
  const gh = JSON.parse(fs.readFileSync(GITHUB_PATH, 'utf8')) as RawGithubOutput;
  const local = JSON.parse(fs.readFileSync(LOCAL_PATH, 'utf8')) as LocalScanOutput;

  const matchedRepoFullNames = new Set<string>();
  const matchedLocalPaths = new Set<string>();
  const matched: MatchedProjectEntry[] = [];

  // Pass 1: exact normalized GitHub remote URL match
  for (const folder of local.folders) {
    const localSlug = normalizeRepoSlugFromUrl(folder.gitRemoteUrl);
    if (!localSlug) continue;
    const repo = gh.repos.find((r) => r.fullName.toLowerCase() === localSlug);
    if (repo) {
      matched.push({ matchType: 'git-remote', confidence: 1, repo, local: folder });
      matchedRepoFullNames.add(repo.fullName);
      matchedLocalPaths.add(folder.fullPath);
    }
  }

  // Pass 2: high-confidence name similarity for remaining items
  for (const folder of local.folders) {
    if (matchedLocalPaths.has(folder.fullPath)) continue;
    let bestRepo: RawGithubRepo | null = null;
    let bestScore = 0;

    for (const repo of gh.repos) {
      if (matchedRepoFullNames.has(repo.fullName)) continue;
      const score = nameSimilarity(folder.name, repo.name);
      if (score > bestScore) {
        bestScore = score;
        bestRepo = repo;
      }
    }

    if (bestRepo && bestScore >= 0.78) {
      matched.push({
        matchType: 'name-similarity',
        confidence: Number(bestScore.toFixed(2)),
        repo: bestRepo,
        local: folder,
      });
      matchedRepoFullNames.add(bestRepo.fullName);
      matchedLocalPaths.add(folder.fullPath);
    }
  }

  const githubOnly = gh.repos.filter((r) => !matchedRepoFullNames.has(r.fullName));
  const localOnlyBySemester: Record<number, LocalFolderScan[]> = {};
  for (const folder of local.folders) {
    if (matchedLocalPaths.has(folder.fullPath)) continue;
    const list = localOnlyBySemester[folder.semester] ?? [];
    list.push(folder);
    localOnlyBySemester[folder.semester] = list;
  }

  const output: MatchedOutput = {
    generatedAt: new Date().toISOString(),
    matched,
    githubOnly,
    localOnlyBySemester,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const res = matchProjects();
  if (process.argv.includes('--summary')) {
    console.log('\n=== MATCHED (' + res.matched.length + ') ===');
    for (const m of res.matched) {
      console.log(
        `${m.repo.name} <-> sem${m.local.semester}/${m.local.name} | ${m.matchType} | stack=${m.local.detectedStack.join(',')} | files=${m.local.totalFiles} | shots=${m.local.screenshotCandidates.length} | readme=${Boolean(m.repo.readmeExcerpt || m.local.hasReadme)}`,
      );
    }
    console.log('\n=== GITHUB ONLY (' + res.githubOnly.length + ') ===');
    for (const g of res.githubOnly) {
      console.log(
        `${g.name} | lang=${g.primaryLanguage ?? 'none'} | pushed=${g.pushedAt.slice(0, 10)} | desc=${g.description ?? '-'} | readme=${Boolean(g.readmeExcerpt)}`,
      );
    }
    console.log('\n=== LOCAL ONLY ===');
    for (const [sem, items] of Object.entries(res.localOnlyBySemester)) {
      console.log(`-- Semester ${sem} (${items.length}) --`);
      for (const l of items) {
        console.log(
          `${l.name} | stack=${l.detectedStack.join(',')} | files=${l.totalFiles} | shots=${l.screenshotCandidates.length} | remote=${l.gitRemoteUrl ?? 'none'} | readme=${l.hasReadme}`,
        );
      }
    }
  } else {
    console.log(
      `Match complete: ${res.matched.length} matched, ${res.githubOnly.length} GitHub-only, ${Object.values(res.localOnlyBySemester).flat().length} local-only.`,
    );
  }
}
