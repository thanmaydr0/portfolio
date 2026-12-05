import fs from 'node:fs';
import path from 'node:path';
import type { IngestConfig } from './ingest-github';

export interface LocalFolderScan {
  semester: number;
  semesterRoot: string;
  name: string;
  fullPath: string;
  isCurrentWorkspace: boolean;
  detectedStack: string[];
  hasReadme: boolean;
  readmeSummary: string | null;
  fileCountsByExt: Record<string, number>;
  totalFiles: number;
  lastModified: string | null;
  gitRemoteUrl: string | null;
  screenshotCandidates: string[];
}

export interface LocalScanOutput {
  scannedAt: string;
  folders: LocalFolderScan[];
  looseFilesBySemester: Record<number, string[]>;
}

const ROOT_DIR = process.cwd();
const CONFIG_PATH = path.join(ROOT_DIR, 'scripts', 'ingest.config.json');
const RAW_DIR = path.join(ROOT_DIR, 'content', '_raw');
const OUT_PATH = path.join(RAW_DIR, 'local-scan.json');

const MAX_BINARY_BYTES = 5 * 1024 * 1024;

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  '.venv',
  'venv',
  'env',
  '__pycache__',
  '.next',
  'dist',
  'build',
  'out',
  'target',
  '.gradle',
  '.idea',
  '.vscode',
  '.cache',
  'coverage',
  '.pytest_cache',
  '.mypy_cache',
]);

const SENSITIVE_FILE_PATTERN =
  /(^\.env(\.|$)|\.env$|\.pem$|\.key$|\.keystore$|\.jks$|\.p12$|\.pfx$|^id_rsa|^id_ed25519|credentials|secret|token|marksheet|aadhaar|passport|pan_card|bank|financial|transcript)/i;

const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']);

function sanitizeGitRemote(url: string): string {
  // Strip any embedded credentials from https://user:pass@host/... URLs
  return url.replace(/^(https?:\/\/)[^/@]+@/i, '$1').trim();
}

function readGitRemote(projectDir: string): string | null {
  const gitConfigPath = path.join(projectDir, '.git', 'config');
  if (!fs.existsSync(gitConfigPath)) return null;
  try {
    const content = fs.readFileSync(gitConfigPath, 'utf8');
    const originMatch = content.match(/\[remote\s+"origin"\][^[]*?url\s*=\s*(.+)/i);
    if (originMatch?.[1]) {
      return sanitizeGitRemote(originMatch[1]);
    }
    const anyUrl = content.match(/^\s*url\s*=\s*(.+)$/m);
    return anyUrl?.[1] ? sanitizeGitRemote(anyUrl[1]) : null;
  } catch {
    return null;
  }
}

function readPackageJsonStack(pkgPath: string): string[] {
  try {
    const raw = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = new Set([
      ...Object.keys(raw.dependencies ?? {}),
      ...Object.keys(raw.devDependencies ?? {}),
    ]);
    const stack: string[] = [];
    if (deps.has('next')) stack.push('Next.js');
    if (deps.has('react')) stack.push('React');
    if (deps.has('react-native') || deps.has('expo')) stack.push('React Native / Expo');
    if (deps.has('vue')) stack.push('Vue');
    if (deps.has('svelte')) stack.push('Svelte');
    if (deps.has('express')) stack.push('Express');
    if (deps.has('fastify')) stack.push('Fastify');
    if (deps.has('tailwindcss')) stack.push('Tailwind CSS');
    if (deps.has('typescript')) stack.push('TypeScript');
    if (deps.has('three') || deps.has('@react-three/fiber')) stack.push('Three.js');
    if (deps.has('prisma') || deps.has('mongoose') || deps.has('pg') || deps.has('mysql2')) {
      stack.push('Database');
    }
    return stack.length > 0 ? stack : ['Node.js'];
  } catch {
    return ['Node.js'];
  }
}

function readRequirementsStack(reqPath: string): string[] {
  try {
    const content = fs.readFileSync(reqPath, 'utf8').toLowerCase();
    const stack = ['Python'];
    if (content.includes('fastapi')) stack.push('FastAPI');
    if (content.includes('flask')) stack.push('Flask');
    if (content.includes('django')) stack.push('Django');
    if (content.includes('streamlit')) stack.push('Streamlit');
    if (content.includes('torch') || content.includes('pytorch')) stack.push('PyTorch');
    if (content.includes('tensorflow') || content.includes('keras')) stack.push('TensorFlow');
    if (content.includes('scikit-learn') || content.includes('sklearn')) stack.push('scikit-learn');
    if (content.includes('pandas') || content.includes('numpy')) stack.push('Pandas/NumPy');
    if (content.includes('opencv') || content.includes('cv2')) stack.push('OpenCV');
    return stack;
  } catch {
    return ['Python'];
  }
}

function readReadmeSummary(readmePath: string): string | null {
  try {
    const stat = fs.statSync(readmePath);
    if (stat.size > 200_000) return null;
    const lines = fs
      .readFileSync(readmePath, 'utf8')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('![') && !l.startsWith('[!['));
    const excerpt = lines.slice(0, 4).join(' ');
    return excerpt.length > 260 ? `${excerpt.slice(0, 260)}...` : excerpt || null;
  } catch {
    return null;
  }
}

function scanSingleProjectDir(
  semester: number,
  semesterRoot: string,
  name: string,
  fullPath: string,
): LocalFolderScan {
  const stack = new Set<string>();
  const fileCountsByExt: Record<string, number> = {};
  const screenshotCandidates: string[] = [];
  let totalFiles = 0;
  let latestMtime = 0;
  let hasReadme = false;
  let readmeSummary: string | null = null;

  const isCurrentWorkspace = path.resolve(fullPath) === path.resolve(ROOT_DIR);

  const walk = (dir: string, depth: number) => {
    if (depth > 5) return;
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(path.join(dir, entry.name), depth + 1);
        continue;
      }

      if (!entry.isFile()) continue;
      if (SENSITIVE_FILE_PATTERN.test(entry.name)) continue;

      const filePath = path.join(dir, entry.name);
      let stat: fs.Stats;
      try {
        stat = fs.statSync(filePath);
      } catch {
        continue;
      }
      if (stat.size > MAX_BINARY_BYTES) continue;

      totalFiles += 1;
      if (stat.mtimeMs > latestMtime) latestMtime = stat.mtimeMs;

      const ext = path.extname(entry.name).toLowerCase() || '(no-ext)';
      fileCountsByExt[ext] = (fileCountsByExt[ext] ?? 0) + 1;

      const lower = entry.name.toLowerCase();
      if (!hasReadme && (lower === 'readme.md' || lower === 'readme.txt')) {
        hasReadme = true;
        readmeSummary = readReadmeSummary(filePath);
      }

      if (lower === 'package.json') {
        for (const s of readPackageJsonStack(filePath)) stack.add(s);
      } else if (lower === 'requirements.txt' || lower === 'pyproject.toml') {
        for (const s of readRequirementsStack(filePath)) stack.add(s);
      } else if (lower === 'pom.xml' || lower === 'build.gradle' || lower === 'build.gradle.kts') {
        stack.add('Java');
      } else if (lower === 'cargo.toml') {
        stack.add('Rust');
      } else if (lower === 'go.mod') {
        stack.add('Go');
      } else if (lower === 'pubspec.yaml') {
        stack.add('Flutter / Dart');
      } else if (lower === 'dockerfile') {
        stack.add('Docker');
      }

      if (ext === '.ipynb') stack.add('Jupyter Notebook');
      if (ext === '.py') stack.add('Python');
      if (ext === '.java') stack.add('Java');
      if (ext === '.cpp' || ext === '.cc' || ext === '.hpp') stack.add('C++');
      if (ext === '.c') stack.add('C');
      if (ext === '.ts' || ext === '.tsx') stack.add('TypeScript');
      if (ext === '.js' || ext === '.jsx') stack.add('JavaScript');
      if (ext === '.html') stack.add('HTML/CSS');
      if (ext === '.sql') stack.add('SQL');
      if (ext === '.dart') stack.add('Dart');
      if (ext === '.kt') stack.add('Kotlin');

      if (
        IMAGE_EXTS.has(ext) &&
        screenshotCandidates.length < 20 &&
        !/favicon|logo-mark/i.test(lower)
      ) {
        screenshotCandidates.push(filePath);
      }
    }
  };

  walk(fullPath, 0);

  return {
    semester,
    semesterRoot,
    name,
    fullPath,
    isCurrentWorkspace,
    detectedStack: Array.from(stack).sort(),
    hasReadme,
    readmeSummary,
    fileCountsByExt,
    totalFiles,
    lastModified: latestMtime > 0 ? new Date(latestMtime).toISOString() : null,
    gitRemoteUrl: readGitRemote(fullPath),
    screenshotCandidates,
  };
}

export function scanLocalFolders(): LocalScanOutput {
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8')) as IngestConfig;
  fs.mkdirSync(RAW_DIR, { recursive: true });

  const nestedContainers = new Set(
    (config.nestedContainerDirs ?? []).map((p) => path.resolve(p)),
  );
  const folders: LocalFolderScan[] = [];
  const looseFilesBySemester: Record<number, string[]> = {};

  for (const sem of config.semesterFolders) {
    if (!fs.existsSync(sem.path)) {
      looseFilesBySemester[sem.semester] = [];
      continue;
    }

    const entries = fs.readdirSync(sem.path, { withFileTypes: true });
    const loose: string[] = [];

    for (const entry of entries) {
      if (entry.name.startsWith('.') && SKIP_DIRS.has(entry.name)) continue;
      const fullPath = path.join(sem.path, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        if (nestedContainers.has(path.resolve(fullPath))) {
          const subEntries = fs.readdirSync(fullPath, { withFileTypes: true });
          for (const sub of subEntries) {
            if (sub.isDirectory() && !SKIP_DIRS.has(sub.name)) {
              const subFull = path.join(fullPath, sub.name);
              folders.push(
                scanSingleProjectDir(sem.semester, sem.path, `Projects/${sub.name}`, subFull),
              );
            }
          }
          continue;
        }
        folders.push(scanSingleProjectDir(sem.semester, sem.path, entry.name, fullPath));
      } else if (entry.isFile() && !SENSITIVE_FILE_PATTERN.test(entry.name)) {
        loose.push(entry.name);
      }
    }

    looseFilesBySemester[sem.semester] = loose;
  }

  const output: LocalScanOutput = {
    scannedAt: new Date().toISOString(),
    folders,
    looseFilesBySemester,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(output, null, 2), 'utf8');
  return output;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename)) {
  const res = scanLocalFolders();
  console.log(`Local scan complete: ${res.folders.length} folders -> content/_raw/local-scan.json`);
}
