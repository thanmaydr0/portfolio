import type { FxTier } from '@/features/perf/detectHardwareTier';
import { FX_TIER_ORDER } from '@/features/perf/perfStore';
import { EASTER_EGG_CATALOG, type EasterEggId } from '@/features/easter/easterEggStore';
import { THEMES, type ThemeId } from '@/features/theme/themes';
import { parseCommandLine, suggestClosestCommand } from './commandParser';
import {
  normalizeVfsPath,
  renderVfsTree,
  resolveVfsNode,
  type TerminalContextData,
  type VirtualDirNode,
} from './virtualFs';

export interface TerminalLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface TerminalEntry {
  id: number;
  command?: string;
  cwd?: string;
  lines: string[];
  kind?: 'info' | 'error' | 'accent' | 'matrix' | 'hack' | 'ascii';
  links?: TerminalLink[];
}

export interface CommandRuntime {
  cwd: string;
  setCwd: (next: string) => void;
  fs: VirtualDirNode;
  data: TerminalContextData;
  history: string[];
  theme: ThemeId;
  fxTier: FxTier;
  soundEnabled: boolean;
  discoveredEggs: EasterEggId[];
  setTheme: (theme: ThemeId) => void;
  setFxTier: (tier: FxTier) => void;
  setSound: (on: boolean) => Promise<void>;
  unlockEgg: (id: EasterEggId) => void;
  navigate: (href: string) => void;
  closeOverlay: () => void;
  clearOutput: () => void;
}

export async function executeTerminalCommand(
  rawInput: string,
  rt: CommandRuntime,
  nextId: number,
): Promise<TerminalEntry | null> {
  const parsed = parseCommandLine(rawInput);
  if (!parsed.cmd) return null;

  const { cmd, args, flags } = parsed;
  const base = { id: nextId, command: rawInput.trim(), cwd: rt.cwd };

  switch (cmd) {
    case 'help':
      return {
        ...base,
        kind: 'accent',
        lines: [
          'NAVIGATION : ls [dir] | cd <dir> | tree [dir] | cat <slug|file> | open <slug>',
          'INTEL      : whoami | about | skills [--category <cat>] | projects [--tag <tag>] | neofetch',
          'SYSTEM     : theme [name] | fx <ULTRA|HIGH|LOW|OFF> | sound <on|off> | history | clear | exit',
          'SHORTCUTS  : contact | resume | github | eggs',
          'FUN / LORE : matrix | hack | sudo hire me',
        ],
      };

    case 'whoami': {
      const p = rt.data.profile;
      return {
        ...base,
        lines: [
          `${p.identity.displayName} // ${p.identity.alias}`,
          `STATUS   : ${p.purpose.availabilityBadge}`,
          `PROGRAM  : ${p.education.degree} @ ${p.education.institution} (Sem ${p.education.currentSemester}, Class of ${p.education.expectedGraduationYear})`,
          `ROLES    : ${p.purpose.targetRoles.join(' · ')}`,
          `MODE     : ${p.purpose.workPreference}`,
        ],
      };
    }

    case 'about': {
      const p = rt.data.profile;
      return {
        ...base,
        lines: [
          p.identity.bio,
          '',
          `CORE_VALUES : ${p.skills.threeWords.map((w) => w.toUpperCase()).join(' // ')}`,
          `LANGUAGES   : ${p.identity.languages.join(', ')}`,
          `OFF_CLOCK   : ${p.skills.hobbies.join(' & ')} (${p.education.clubs.join(', ')})`,
          `BLOCKLIST   : ${p.skills.notInterestedIn.join(', ')}`,
        ],
      };
    }

    case 'skills': {
      const catFlag = typeof flags.category === 'string' ? flags.category.toLowerCase() : null;
      const cats = rt.data.profile.skills.categoryLevels;
      const items = rt.data.profile.skills.items;

      if (catFlag) {
        if (catFlag === 'languages') {
          return {
            ...base,
            lines: [
              'CATEGORY // LANGUAGES:',
              ...items.map((i) => `  - ${i.name}: ${i.level}`),
            ],
          };
        }
        if (catFlag in cats) {
          const val = cats[catFlag as keyof typeof cats];
          const matchingProjects = rt.data.projects
            .filter((p) =>
              p.domains.some((d) => d.toLowerCase().includes(catFlag === 'aiml' ? 'ai' : catFlag)),
            )
            .map((p) => p.title);
          return {
            ...base,
            lines: [
              `CATEGORY // ${catFlag.toUpperCase()}: ${val}`,
              matchingProjects.length > 0
                ? `RELATED MISSIONS: ${matchingProjects.slice(0, 6).join(', ')}`
                : 'RELATED MISSIONS: See /projects index',
            ],
          };
        }
        return {
          ...base,
          kind: 'error',
          lines: [
            `Unknown category "${catFlag}". Available: frontend, backend, cloud, aiml, databases, languages.`,
          ],
        };
      }

      return {
        ...base,
        lines: [
          `CORE LANGUAGES   : ${items.map((i) => `${i.name} (${i.level})`).join(' · ')}`,
          `FRONTEND         : ${cats.frontend}`,
          `BACKEND          : ${cats.backend}`,
          `CLOUD            : ${cats.cloud}`,
          `AI / ML          : ${cats.aiml}`,
          `DATABASES        : ${cats.databases}`,
          `CURRENTLY STUDY  : ${rt.data.profile.skills.currentlyLearning.join(', ')}`,
        ],
      };
    }

    case 'projects': {
      const tagFlag = typeof flags.tag === 'string' ? flags.tag.toLowerCase() : null;
      const list = rt.data.projects.filter((p) => {
        if (!tagFlag) return true;
        return (
          p.tags.some((t) => t.toLowerCase().includes(tagFlag)) ||
          p.stack.some((s) => s.toLowerCase().includes(tagFlag)) ||
          p.domains.some((d) => d.toLowerCase().includes(tagFlag))
        );
      });

      if (list.length === 0) {
        return {
          ...base,
          kind: 'error',
          lines: [`No missions matched --tag "${tagFlag}". Try: projects --tag react`],
        };
      }

      return {
        ...base,
        lines: [
          `MATCHED MISSIONS (${list.length}):`,
          ...list
            .slice(0, 12)
            .map(
              (p) =>
                `  [${p.tier.padEnd(9)}] ${p.slug.padEnd(22)} ${p.title} (${p.stack.slice(0, 3).join(', ')})`,
            ),
          ...(list.length > 12 ? [`  ...and ${list.length - 12} more (use open <slug> or visit /projects)`] : []),
        ],
        links: list.slice(0, 3).map((p) => ({
          label: `Open ${p.slug}`,
          href: `/projects/${p.slug}`,
        })),
      };
    }

    case 'open': {
      const target = args[0]?.replace(/\.mdx$/, '');
      if (!target) {
        return { ...base, kind: 'error', lines: ['Usage: open <project-slug> (e.g. open soundask)'] };
      }
      const match = rt.data.projects.find((p) => p.slug === target);
      if (!match) {
        return {
          ...base,
          kind: 'error',
          lines: [`Project slug "${target}" not found. Try "projects" or Tab completion.`],
        };
      }
      rt.closeOverlay();
      rt.navigate(`/projects/${match.slug}`);
      return {
        ...base,
        kind: 'accent',
        lines: [`Opening dossier /projects/${match.slug} (${match.title})...`],
      };
    }

    case 'cat': {
      const target = args[0];
      if (!target) {
        return { ...base, kind: 'error', lines: ['Usage: cat <file|slug> (e.g. cat soundask)'] };
      }
      const normalized = normalizeVfsPath(rt.cwd, target);
      let node = resolveVfsNode(rt.fs, normalized);
      if (!node && !target.endsWith('.mdx')) {
        node = resolveVfsNode(rt.fs, `/projects/${target}.mdx`);
      }
      if (!node) {
        return {
          ...base,
          kind: 'error',
          lines: [`cat: ${target}: No such file or mission slug.`],
        };
      }
      if (node.kind === 'dir') {
        return {
          ...base,
          kind: 'error',
          lines: [`cat: ${node.path}: Is a directory. Try "ls ${node.path}".`],
        };
      }
      return {
        ...base,
        lines: node.content.split('\n'),
        links: node.slug ? [{ label: `Open Dossier /projects/${node.slug}`, href: `/projects/${node.slug}` }] : undefined,
      };
    }

    case 'ls': {
      const targetPath = normalizeVfsPath(rt.cwd, args[0]);
      const node = resolveVfsNode(rt.fs, targetPath);
      if (!node) {
        return { ...base, kind: 'error', lines: [`ls: cannot access "${targetPath}": Not found.`] };
      }
      if (node.kind === 'file') {
        return { ...base, lines: [node.path] };
      }
      const items = Object.values(node.children).sort((a, b) =>
        a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'dir' ? -1 : 1,
      );
      return {
        ...base,
        lines: [
          `${node.path} (${items.length} entries):`,
          ...items.map((item) => (item.kind === 'dir' ? `  [DIR]  ${item.name}/` : `  [FILE] ${item.name}`)),
        ],
      };
    }

    case 'cd': {
      const targetPath = normalizeVfsPath(rt.cwd, args[0] ?? '/');
      const node = resolveVfsNode(rt.fs, targetPath);
      if (!node) {
        return { ...base, kind: 'error', lines: [`cd: ${targetPath}: No such directory.`] };
      }
      if (node.kind !== 'dir') {
        return { ...base, kind: 'error', lines: [`cd: ${targetPath}: Not a directory.`] };
      }
      rt.setCwd(node.path);
      return { ...base, lines: [`cwd -> ${node.path}`] };
    }

    case 'tree': {
      const targetPath = normalizeVfsPath(rt.cwd, args[0]);
      const node = resolveVfsNode(rt.fs, targetPath);
      if (!node) {
        return { ...base, kind: 'error', lines: [`tree: ${targetPath}: No such file or directory.`] };
      }
      return { ...base, lines: renderVfsTree(node, 0, 2) };
    }

    case 'theme': {
      const raw = args[0]?.toUpperCase();
      if (!raw) {
        return {
          ...base,
          lines: [
            `ACTIVE THEME: ${rt.theme}`,
            `PRESETS     : ${THEMES.map((t) => `${t.id} (${t.codename})`).join(' | ')}`,
            'Usage: theme <RED-SHIFT|NEON-DUSK|AMBER-RAIN|TOXIC-GRID>',
          ],
        };
      }
      const matched = THEMES.find((t) => t.id === raw || t.label.toUpperCase() === raw);
      if (!matched) {
        return {
          ...base,
          kind: 'error',
          lines: [`Unknown theme "${args[0]}". Try: ${THEMES.map((t) => t.id).join(', ')}`],
        };
      }
      rt.setTheme(matched.id);
      return { ...base, kind: 'accent', lines: [`Theme switched -> ${matched.id} (${matched.codename})`] };
    }

    case 'fx': {
      const raw = args[0]?.toUpperCase() as FxTier | undefined;
      if (!raw) {
        return {
          ...base,
          lines: [`ACTIVE FX: ${rt.fxTier}`, `LEVELS   : ${FX_TIER_ORDER.join(' | ')}`],
        };
      }
      if (!FX_TIER_ORDER.includes(raw)) {
        return {
          ...base,
          kind: 'error',
          lines: [`Unknown FX tier "${args[0]}". Choose: ULTRA, HIGH, LOW, OFF.`],
        };
      }
      rt.setFxTier(raw);
      return { ...base, kind: 'accent', lines: [`Performance FX tier set -> ${raw}`] };
    }

    case 'sound': {
      const arg = args[0]?.toLowerCase();
      if (arg !== 'on' && arg !== 'off') {
        return {
          ...base,
          lines: [`SYNTH_AUDIO: ${rt.soundEnabled ? 'ON' : 'OFF'}`, 'Usage: sound on | sound off'],
        };
      }
      await rt.setSound(arg === 'on');
      return {
        ...base,
        kind: 'accent',
        lines: [`Web Audio synthesizer ${arg === 'on' ? 'ONLINE (user gesture accepted)' : 'MUTED'}.`],
      };
    }

    case 'contact':
      return {
        ...base,
        lines: [
          `EMAIL : ${rt.data.profile.contact.email}`,
          `MODE  : ${rt.data.profile.purpose.workPreference}`,
          'UPLINK: Open Contact section or choose a channel below:',
        ],
        links: [
          { label: 'Go to Contact', href: '/#contact' },
          ...rt.data.profile.contact.links.map((l) => ({
            label: l.label,
            href: l.url,
            external: l.url.startsWith('http'),
          })),
        ],
      };

    case 'resume':
      return {
        ...base,
        lines: ['Opening resume dossier metadata -> /resume'],
        links: [{ label: 'Open /resume', href: '/resume' }],
      };

    case 'github': {
      const gh = rt.data.profile.contact.links.find((l) => l.platform === 'github');
      return {
        ...base,
        lines: [
          `GITHUB HANDLE : ${gh?.username ?? 'thanmaydr0'}`,
          `PUBLIC REPOS  : ${rt.data.repoCount} tracked in content/github-stats.json`,
        ],
        links: gh ? [{ label: `Open ${gh.url}`, href: gh.url, external: true }] : undefined,
      };
    }

    case 'clear':
      rt.clearOutput();
      return null;

    case 'history':
      return {
        ...base,
        lines:
          rt.history.length === 0
            ? ['No command history recorded in this session yet.']
            : rt.history.map((h, i) => `  ${String(i + 1).padStart(2, '0')}  ${h}`),
      };

    case 'neofetch': {
      const p = rt.data.profile;
      return {
        ...base,
        kind: 'ascii',
        lines: [
          '      /\\        USER    : ' + `${p.identity.displayName} (${p.identity.alias})`,
          '     /  \\       STATUS  : ' + p.purpose.availabilityBadge,
          '    / /\\ \\      SCHOOL  : ' + `${p.education.institution} (Sem ${p.education.currentSemester})`,
          '   / ____ \\     REPOS   : ' + `${rt.data.repoCount} public (${rt.data.projects.length} curated missions)`,
          '  /_/    \\_\\    LANGS   : ' + rt.data.languagesList.join(', '),
          '  AKIRA//SHELL  THEME   : ' + `${rt.theme} | FX:${rt.fxTier} | EGGS:${rt.discoveredEggs.length}/7`,
        ],
      };
    }

    case 'matrix':
      rt.unlockEgg('matrix');
      return {
        ...base,
        kind: 'matrix',
        lines: ['DIGITAL_RAIN // STREAM ACTIVE — type "clear" to purge buffer.'],
      };

    case 'hack':
      return {
        ...base,
        kind: 'hack',
        lines: ['INITIATING HARMLESS RECRUITER HANDSHAKE...'],
      };

    case 'sudo': {
      const sub = args.join(' ').toLowerCase();
      if (sub === 'hire me') {
        rt.unlockEgg('sudo');
        return {
          ...base,
          kind: 'accent',
          lines: [
            '[sudo] password for recruiter: ********',
            `ACCESS GRANTED: ${rt.data.profile.identity.displayName} is ${rt.data.profile.purpose.availabilityBadge}!`,
            `Roles: ${rt.data.profile.purpose.targetRoles.join(', ')} (${rt.data.profile.purpose.workPreference}).`,
          ],
          links: [
            { label: 'Proceed to /#contact', href: '/#contact' },
            { label: 'Inspect /resume', href: '/resume' },
          ],
        };
      }
      return {
        ...base,
        kind: 'error',
        lines: ['Permission denied. Hint: recruiters only have privilege for "sudo hire me".'],
      };
    }

    case 'eggs':
      return {
        ...base,
        kind: 'accent',
        lines: [
          `EASTER EGGS DISCOVERED: ${rt.discoveredEggs.length} / ${EASTER_EGG_CATALOG.length}`,
          ...EASTER_EGG_CATALOG.map((egg) => {
            const found = rt.discoveredEggs.includes(egg.id);
            return `  [${found ? 'FOUND' : 'LOCKD'}] ${egg.id.padEnd(12)} ${found ? egg.title : egg.hint}`;
          }),
        ],
      };

    case 'exit':
      rt.closeOverlay();
      return {
        ...base,
        lines: ['Terminal overlay closed. Session history preserved.'],
      };

    default: {
      const suggestion = suggestClosestCommand(cmd);
      return {
        ...base,
        kind: 'error',
        lines: [
          `zsh: command not found: ${cmd}`,
          suggestion
            ? `Did you mean "${suggestion}"? Type "help" for full manual.`
            : 'Type "help" for available commands, or try "neofetch" / "sudo hire me".',
        ],
      };
    }
  }
}
