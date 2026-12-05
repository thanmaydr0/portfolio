import type { GithubStatRecord } from '@/content/loaders';
import type {
  AchievementsFile,
  Profile,
  ProjectFrontmatter,
  Semester,
} from '@/content/schemas';

export interface VirtualFileNode {
  kind: 'file';
  name: string;
  path: string;
  content: string;
  slug?: string;
}

export interface VirtualDirNode {
  kind: 'dir';
  name: string;
  path: string;
  children: Record<string, VirtualNode>;
}

export type VirtualNode = VirtualFileNode | VirtualDirNode;

export interface TerminalContextData {
  profile: Profile;
  projects: ProjectFrontmatter[];
  githubStats: Record<string, GithubStatRecord>;
  semesters: Semester[];
  achievements: AchievementsFile;
  repoCount: number;
  languageCount: number;
  languagesList: string[];
}

function semesterFolderName(semNumber: number): string {
  if (semNumber === 1) return '1stsem';
  if (semNumber === 2) return '2ndsem';
  if (semNumber === 3) return '3rdsem';
  return `${semNumber}thsem`;
}

export function normalizeVfsPath(cwd: string, target?: string): string {
  if (!target || target === '~') return '/';
  const raw = target.startsWith('~') ? `/${target.slice(1)}` : target;
  const combined = raw.startsWith('/') ? raw : `${cwd === '/' ? '' : cwd}/${raw}`;
  const parts: string[] = [];
  for (const seg of combined.split('/')) {
    if (!seg || seg === '.') continue;
    if (seg === '..') {
      parts.pop();
    } else {
      parts.push(seg);
    }
  }
  return parts.length === 0 ? '/' : `/${parts.join('/')}`;
}

export function buildVirtualFs(data: TerminalContextData): VirtualDirNode {
  const root: VirtualDirNode = { kind: 'dir', name: '/', path: '/', children: {} };

  root.children['about.txt'] = {
    kind: 'file',
    name: 'about.txt',
    path: '/about.txt',
    content: [
      `${data.profile.identity.displayName} (${data.profile.identity.alias})`,
      `${data.profile.education.degree} @ ${data.profile.education.institution}`,
      `Status: ${data.profile.purpose.availabilityBadge} | Sem ${data.profile.education.currentSemester} | Class of ${data.profile.education.expectedGraduationYear}`,
      '',
      data.profile.identity.bio,
      '',
      `Hobbies: ${data.profile.skills.hobbies.join(', ')} | Clubs: ${data.profile.education.clubs.join(', ')}`,
      `Not looking for: ${data.profile.skills.notInterestedIn.join(', ')}`,
    ].join('\n'),
  };

  root.children['skills.json'] = {
    kind: 'file',
    name: 'skills.json',
    path: '/skills.json',
    content: JSON.stringify(
      {
        languages: data.profile.skills.items,
        categories: data.profile.skills.categoryLevels,
        currentlyLearning: data.profile.skills.currentlyLearning,
      },
      null,
      2,
    ),
  };

  root.children['resume.txt'] = {
    kind: 'file',
    name: 'resume.txt',
    path: '/resume.txt',
    content: [
      `ROUTE: ${data.profile.contact.resumePath ?? '/resume'}`,
      `ROLES: ${data.profile.purpose.targetRoles.join(', ')}`,
      `WORK_MODE: ${data.profile.purpose.workPreference}`,
      `PRIMARY_ACTION: ${data.profile.purpose.primaryAction}`,
    ].join('\n'),
  };

  root.children['contact.txt'] = {
    kind: 'file',
    name: 'contact.txt',
    path: '/contact.txt',
    content: [
      `EMAIL: ${data.profile.contact.email}`,
      ...data.profile.contact.links.map((l) => `${l.label.toUpperCase()}: ${l.url}`),
    ].join('\n'),
  };

  const projectsDir: VirtualDirNode = {
    kind: 'dir',
    name: 'projects',
    path: '/projects',
    children: {},
  };

  for (const p of data.projects) {
    const fileName = `${p.slug}.mdx`;
    const stat = p.repo ? data.githubStats[p.repo] : null;
    projectsDir.children[fileName] = {
      kind: 'file',
      name: fileName,
      path: `/projects/${fileName}`,
      slug: p.slug,
      content: [
        `TITLE: ${p.title} (${p.codename})`,
        `TIER: ${p.tier} | SEM: 0${p.semester} | STATUS: ${p.status.toUpperCase()}`,
        `STACK: ${p.stack.join(', ')}`,
        `DOMAINS: ${p.domains.join(', ')}`,
        stat ? `GITHUB: ${stat.fullName} (stars: ${stat.stars}, pushed: ${stat.pushedAt})` : `REPO: ${p.repo ?? 'local / private'}`,
        p.demo ? `DEMO: ${p.demo}` : 'DEMO: TODO(user)',
        '',
        `SUMMARY: ${p.summary}`,
        '',
        'HIGHLIGHTS:',
        ...p.highlights.map((h) => `  * ${h}`),
      ].join('\n'),
    };
  }
  root.children['projects'] = projectsDir;

  const semestersDir: VirtualDirNode = {
    kind: 'dir',
    name: 'semesters',
    path: '/semesters',
    children: {},
  };

  for (const sem of data.semesters) {
    const dirName = semesterFolderName(sem.semester);
    const semPath = `/semesters/${dirName}`;
    const semNode: VirtualDirNode = {
      kind: 'dir',
      name: dirName,
      path: semPath,
      children: {
        'overview.txt': {
          kind: 'file',
          name: 'overview.txt',
          path: `${semPath}/overview.txt`,
          content: [
            `${sem.code} // ${sem.title} (${sem.period ?? 'N/A'})`,
            `DISK_STATUS: ${sem.status}`,
            '',
            ...sem.highlights.map((h) => `- ${h}`),
          ].join('\n'),
        },
      },
    };

    if (sem.courses.length > 0) {
      semNode.children['courses.txt'] = {
        kind: 'file',
        name: 'courses.txt',
        path: `${semPath}/courses.txt`,
        content: sem.courses.map((c, idx) => `${idx + 1}. ${c}`).join('\n'),
      };
    }

    if (sem.labs.length > 0) {
      semNode.children['labs.txt'] = {
        kind: 'file',
        name: 'labs.txt',
        path: `${semPath}/labs.txt`,
        content: sem.labs
          .map((l) => `* ${l.title} [${l.stack.join(', ')}]\n  ${l.summary}`)
          .join('\n\n'),
      };
    }

    if (sem.miniProjects.length > 0) {
      semNode.children['builds.txt'] = {
        kind: 'file',
        name: 'builds.txt',
        path: `${semPath}/builds.txt`,
        content: sem.miniProjects
          .map((m) => `* ${m.title}${m.slug ? ` (/projects/${m.slug})` : ''}\n  ${m.summary}`)
          .join('\n\n'),
      };
    }

    semestersDir.children[dirName] = semNode;
  }
  root.children['semesters'] = semestersDir;

  const achDir: VirtualDirNode = {
    kind: 'dir',
    name: 'achievements',
    path: '/achievements',
    children: {
      'records.json': {
        kind: 'file',
        name: 'records.json',
        path: '/achievements/records.json',
        content: JSON.stringify(data.achievements, null, 2),
      },
    },
  };
  root.children['achievements'] = achDir;

  return root;
}

export function resolveVfsNode(root: VirtualDirNode, absPath: string): VirtualNode | null {
  if (absPath === '/') return root;
  const parts = absPath.split('/').filter(Boolean);
  let cur: VirtualNode = root;
  for (const part of parts) {
    if (cur.kind !== 'dir') return null;
    const child: VirtualNode | undefined = cur.children[part];
    if (!child) return null;
    cur = child;
  }
  return cur;
}

export function renderVfsTree(node: VirtualNode, depth = 0, maxDepth = 2): string[] {
  const indent = '  '.repeat(depth);
  if (node.kind === 'file') {
    return [`${indent}|-- ${node.name}`];
  }
  const lines = depth === 0 ? [`${node.path}`] : [`${indent}+-- ${node.name}/`];
  if (depth >= maxDepth) {
    const childCount = Object.keys(node.children).length;
    if (childCount > 0) {
      lines.push(`${indent}  ... (${childCount} entries)`);
    }
    return lines;
  }
  const sorted = Object.values(node.children).sort((a, b) =>
    a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'dir' ? -1 : 1,
  );
  for (const child of sorted) {
    lines.push(...renderVfsTree(child, depth + 1, maxDepth));
  }
  return lines;
}
