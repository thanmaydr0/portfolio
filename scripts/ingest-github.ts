import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export interface IngestConfig {
  githubUsername: string;
  repoScope: {
    includeForks: boolean;
    includePrivate: boolean;
    includeOrg: boolean;
  };
  semesterFolders: Array<{ semester: number; path: string }>;
  nestedContainerDirs?: string[];
  cacheMaxAgeMinutes?: number;
}

export interface RawGithubRepo {
  name: string;
  fullName: string;
  description: string | null;
  topics: string[];
  primaryLanguage: string | null;
  languages: Record<string, number>;
  stars: number;
  forks: number;
  isFork: boolean;
  isPrivate: boolean;
  createdAt: string;
  pushedAt: string;
  homepage: string | null;
  htmlUrl: string;
  license: string | null;
  defaultBranch: string;
  readmeExcerpt: string | null;
}

export interface RawGithubOutput {
  fetchedAt: string;
  username: string;
  source: 'gh-cli' | 'rest-api' | 'cache';
  repos: RawGithubRepo[];
}

interface GithubApiRepo {
  name: string;
  full_name: string;
  description: string | null;
  topics?: string[];
  language: string | null;
  languages_url: string;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  private: boolean;
  created_at: string;
  pushed_at: string;
  homepage: string | null;
  html_url: string;
  license: { spdx_id?: string | null } | null;
  default_branch: string;
}

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, 'scripts', 'ingest.config.json');
const RAW_DIR = path.join(ROOT_DIR, 'content', '_raw');
const OUT_PATH = path.join(RAW_DIR, 'github.json');

function readConfig(): IngestConfig {
  return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) as IngestConfig;
}

function isGhAuthenticated(): boolean {
  try {
    execFileSync('gh', ['auth', 'status'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

function trimReadme(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return null;
  return cleaned.length > 4000 ? `${cleaned.slice(0, 4000)}\n...[trimmed]` : cleaned;
}

function ghApiJson<T>(endpoint: string): T {
  const out = execFileSync('gh', ['api', endpoint], {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return JSON.parse(out) as T;
}

function ghApiText(endpoint: string): string | null {
  try {
    return execFileSync(
      'gh',
      ['api', '-H', 'Accept: application/vnd.github.raw+json', endpoint],
      { encoding: 'utf8', maxBuffer: 5 * 1024 * 1024 },
    );
  } catch {
    return null;
  }
}

async function fetchRestJson<T>(
  url: string,
  token?: string,
): Promise<{ data: T | null; remaining: number | null }> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'thanmay-portfolio-ingestor',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, { headers });
  const remainingHeader = res.headers.get('x-ratelimit-remaining');
  const remaining = remainingHeader !== null ? Number(remainingHeader) : null;
  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      return { data: null, remaining: 0 };
    }
    throw new Error(`GitHub REST API failed (${res.status} ${res.statusText}) on ${url}`);
  }
  return { data: (await res.json()) as T, remaining };
}

async function fetchRawReadme(
  fullName: string,
  branch: string,
): Promise<string | null> {
  for (const file of ['README.md', 'readme.md', 'Readme.md']) {
    const res = await fetch(`https://raw.githubusercontent.com/${fullName}/${branch}/${file}`);
    if (res.ok) {
      return await res.text();
    }
  }
  return null;
}

export async function ingestGithub(forceRefresh = false): Promise<RawGithubOutput> {
  const config = readConfig();
  fs.mkdirSync(RAW_DIR, { recursive: true });

  if (!forceRefresh && fs.existsSync(OUT_PATH)) {
    try {
      const cached = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8')) as RawGithubOutput;
      const ageMinutes = (Date.now() - new Date(cached.fetchedAt).getTime()) / 60_000;
      if (ageMinutes < (config.cacheMaxAgeMinutes ?? 360) && cached.username === config.githubUsername) {
        let updated = false;
        for (const repo of cached.repos) {
          if (repo.readmeExcerpt === null) {
            const raw = await fetchRawReadme(repo.fullName, repo.defaultBranch);
            if (raw) {
              repo.readmeExcerpt = trimReadme(raw);
              updated = true;
            }
          }
        }
        if (updated) {
          fs.writeFileSync(OUT_PATH, JSON.stringify(cached, null, 2), 'utf8');
        }
        return { ...cached, source: 'cache' };
      }
    } catch {
      // Re-fetch if cache file is unreadable.
    }
  }

  const useGh = isGhAuthenticated();
  const token = process.env.GITHUB_TOKEN;

  let rawRepos: GithubApiRepo[] = [];
  let apiRemaining: number | null = 60;

  if (useGh) {
    rawRepos = ghApiJson<GithubApiRepo[]>(
      `users/${config.githubUsername}/repos?per_page=100&type=owner&sort=pushed`,
    );
  } else {
    const res = await fetchRestJson<GithubApiRepo[]>(
      `https://api.github.com/users/${config.githubUsername}/repos?per_page=100&type=owner&sort=pushed`,
      token,
    );
    if (!res.data) {
      throw new Error('GitHub REST API rate-limited on repo list; set GITHUB_TOKEN or wait for reset.');
    }
    rawRepos = res.data;
    apiRemaining = res.remaining;
  }

  const filtered = rawRepos.filter((r) => {
    if (!config.repoScope.includeForks && r.fork) return false;
    if (!config.repoScope.includePrivate && r.private) return false;
    return true;
  });

  const repos: RawGithubRepo[] = [];
  for (const r of filtered) {
    let languages: Record<string, number> = {};
    let readmeRaw: string | null = null;

    if (useGh) {
      try {
        languages = ghApiJson<Record<string, number>>(`repos/${r.full_name}/languages`);
      } catch {
        languages = {};
      }
      readmeRaw = ghApiText(`repos/${r.full_name}/readme`);
    } else {
      if (apiRemaining === null || apiRemaining > 5) {
        try {
          const langRes = await fetchRestJson<Record<string, number>>(r.languages_url, token);
          languages = langRes.data ?? {};
          apiRemaining = langRes.remaining;
        } catch {
          languages = {};
        }
      }
      readmeRaw = await fetchRawReadme(r.full_name, r.default_branch);
    }

    repos.push({
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      topics: r.topics ?? [],
      primaryLanguage: r.language,
      languages,
      stars: r.stargazers_count,
      forks: r.forks_count,
      isFork: r.fork,
      isPrivate: r.private,
      createdAt: r.created_at,
      pushedAt: r.pushed_at,
      homepage: r.homepage && r.homepage.trim() ? r.homepage.trim() : null,
      htmlUrl: r.html_url,
      license: r.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : null,
      defaultBranch: r.default_branch,
      readmeExcerpt: trimReadme(readmeRaw),
    });
  }

  const output: RawGithubOutput = {
    fetchedAt: new Date().toISOString(),
    username: config.githubUsername,
    source: useGh ? 'gh-cli' : 'rest-api',
    repos,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const force = process.argv.includes('--refresh');
  ingestGithub(force)
    .then((res) => {
      console.log(`GitHub ingest complete (${res.source}): ${res.repos.length} repos -> content/_raw/github.json`);
    })
    .catch((err) => {
      console.error('GitHub ingest failed:', (err as Error).message);
      process.exit(1);
    });
}
