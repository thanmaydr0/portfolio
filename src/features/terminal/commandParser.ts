import { resolveVfsNode, normalizeVfsPath, type VirtualDirNode } from './virtualFs';
import { THEMES } from '@/features/theme/themes';
import { FX_TIER_ORDER } from '@/features/perf/perfStore';

export interface ParsedCommand {
  raw: string;
  cmd: string;
  args: string[];
  flags: Record<string, string | boolean>;
}

export const TERMINAL_COMMANDS = [
  'help',
  'whoami',
  'about',
  'skills',
  'projects',
  'open',
  'cat',
  'ls',
  'cd',
  'tree',
  'theme',
  'fx',
  'sound',
  'contact',
  'resume',
  'github',
  'clear',
  'history',
  'neofetch',
  'matrix',
  'hack',
  'sudo',
  'eggs',
  'exit',
] as const;

export function tokenizeCommand(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    current += ch;
  }
  if (current.length > 0) tokens.push(current);
  return tokens;
}

export function parseCommandLine(rawInput: string): ParsedCommand {
  const raw = rawInput.trim();
  const tokens = tokenizeCommand(raw);
  const cmd = (tokens[0] ?? '').toLowerCase();
  const args: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 1; i < tokens.length; i++) {
    const tok = tokens[i]!;
    if (tok.startsWith('--')) {
      const body = tok.slice(2);
      const eqIdx = body.indexOf('=');
      if (eqIdx !== -1) {
        flags[body.slice(0, eqIdx).toLowerCase()] = body.slice(eqIdx + 1);
      } else {
        const nextTok = tokens[i + 1];
        if (nextTok && !nextTok.startsWith('--')) {
          flags[body.toLowerCase()] = nextTok;
          i += 1;
        } else {
          flags[body.toLowerCase()] = true;
        }
      }
    } else {
      args.push(tok);
    }
  }

  return { raw, cmd, args, flags };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i]![0] = i;
  for (let j = 0; j <= n; j++) dp[0]![j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      );
    }
  }
  return dp[m]![n]!;
}

export function suggestClosestCommand(unknownCmd: string): string | null {
  let best: string | null = null;
  let bestDist = Infinity;
  for (const candidate of TERMINAL_COMMANDS) {
    const d = levenshtein(unknownCmd.toLowerCase(), candidate);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
    }
  }
  return bestDist <= 3 ? best : null;
}

export function getTabCompletion(input: string, cwd: string, root: VirtualDirNode, projectSlugs: string[]): {
  completed: string;
  candidates: string[];
} {
  const tokens = tokenizeCommand(input);
  const endsWithSpace = /\s$/.test(input);

  if (tokens.length === 0 || (tokens.length === 1 && !endsWithSpace)) {
    const prefix = (tokens[0] ?? '').toLowerCase();
    const matches = TERMINAL_COMMANDS.filter((c) => c.startsWith(prefix));
    if (matches.length === 1) {
      return { completed: `${matches[0]} `, candidates: matches };
    }
    return { completed: input, candidates: matches };
  }

  const cmd = tokens[0]!.toLowerCase();
  const partial = endsWithSpace ? '' : (tokens[tokens.length - 1] ?? '');

  let pool: string[] = [];
  if (cmd === 'open') {
    pool = projectSlugs;
  } else if (cmd === 'theme') {
    pool = THEMES.map((t) => t.id.toLowerCase());
  } else if (cmd === 'fx') {
    pool = FX_TIER_ORDER.map((t) => t.toLowerCase());
  } else if (cmd === 'sound') {
    pool = ['on', 'off'];
  } else if (cmd === 'skills') {
    pool = ['--category', 'frontend', 'backend', 'cloud', 'aiml', 'databases', 'languages'];
  } else if (cmd === 'cd' || cmd === 'ls' || cmd === 'tree' || cmd === 'cat') {
    const node = resolveVfsNode(root, normalizeVfsPath(cwd));
    const entries = node && node.kind === 'dir' ? Object.values(node.children).map((c) => c.name) : [];
    pool = cmd === 'cat' ? Array.from(new Set([...entries, ...projectSlugs])) : entries;
  }

  const matches = pool.filter((item) => item.toLowerCase().startsWith(partial.toLowerCase()));
  if (matches.length === 0) {
    return { completed: input, candidates: [] };
  }

  const replacement = matches[0]!;
  if (matches.length === 1) {
    const baseTokens = endsWithSpace ? tokens : tokens.slice(0, -1);
    return { completed: `${[...baseTokens, replacement].join(' ')} `, candidates: matches };
  }
  return { completed: input, candidates: matches };
}
