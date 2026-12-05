import { describe, expect, it, vi } from 'vitest';
import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjects,
  loadSemesters,
} from '@/content/loaders';
import { rankPaletteItems, type PaletteSearchItem } from '@/features/palette/fuzzySearch';
import { computeSiteStats } from '@/features/stats/computeSiteStats';
import {
  getTabCompletion,
  parseCommandLine,
  suggestClosestCommand,
} from '@/features/terminal/commandParser';
import { executeTerminalCommand } from '@/features/terminal/terminalCommands';
import {
  buildVirtualFs,
  normalizeVfsPath,
  renderVfsTree,
  resolveVfsNode,
  type TerminalContextData,
} from '@/features/terminal/virtualFs';

describe('Phase 8 power features (parser, virtual FS, fuzzy search)', () => {
  const profile = loadProfile();
  const projects = loadProjects().map((p) => p.frontmatter);
  const githubStats = loadGithubStats();
  const semesters = loadSemesters();
  const achievements = loadAchievements();
  const siteStats = computeSiteStats({ profile, projects, githubStats, semesters });

  const data: TerminalContextData = {
    profile,
    projects,
    githubStats,
    semesters,
    achievements,
    repoCount: siteStats.publicRepoCount,
    languageCount: siteStats.languageCount,
    languagesList: siteStats.languagesList,
  };
  const fs = buildVirtualFs(data);

  it('parses quoted commands and flags cleanly', () => {
    const p1 = parseCommandLine('skills --category frontend');
    expect(p1.cmd).toBe('skills');
    expect(p1.flags.category).toBe('frontend');

    const p2 = parseCommandLine('projects --tag=react');
    expect(p2.cmd).toBe('projects');
    expect(p2.flags.tag).toBe('react');

    expect(suggestClosestCommand('neofecth')).toBe('neofetch');
  });

  it('navigates virtual filesystem and supports tab completion', () => {
    expect(normalizeVfsPath('/semesters/4thsem', '..')).toBe('/semesters');
    expect(resolveVfsNode(fs, '/projects/soundask.mdx')?.kind).toBe('file');
    expect(resolveVfsNode(fs, '/semesters/3rdsem')?.kind).toBe('dir');

    const treeLines = renderVfsTree(fs, 0, 2);
    expect(treeLines.some((l) => l.includes('5thsem/'))).toBe(true);

    const comp = getTabCompletion('open sounda', '/', fs, projects.map((p) => p.slug));
    expect(comp.completed).toBe('open soundask ');
  });

  it('executes core terminal commands with real data and witty suggestions', async () => {
    let cwd = '/';
    const unlockEgg = vi.fn();

    const makeRt = () => ({
      cwd,
      setCwd: (n: string) => {
        cwd = n;
      },
      fs,
      data,
      history: ['help'],
      theme: 'RED-SHIFT' as const,
      fxTier: 'HIGH' as const,
      soundEnabled: false,
      discoveredEggs: [],
      setTheme: vi.fn(),
      setFxTier: vi.fn(),
      setSound: vi.fn(async () => {}),
      unlockEgg,
      navigate: vi.fn(),
      closeOverlay: vi.fn(),
      clearOutput: vi.fn(),
    });

    const neo = await executeTerminalCommand('neofetch', makeRt(), 1);
    expect(neo?.lines.join('\n')).toContain(`${siteStats.publicRepoCount} public`);
    expect(neo?.lines.join('\n')).toContain(profile.identity.alias);

    const sudo = await executeTerminalCommand('sudo hire me', makeRt(), 2);
    expect(unlockEgg).toHaveBeenCalledWith('sudo');
    expect(sudo?.links?.some((l) => l.href === '/#contact')).toBe(true);

    const unknown = await executeTerminalCommand('hep', makeRt(), 3);
    expect(unknown?.kind).toBe('error');
    expect(unknown?.lines.join(' ')).toContain('Did you mean "help"');
  });

  it('ranks Command Palette fuzzy search accurately', () => {
    const items: PaletteSearchItem[] = [
      { id: '1', group: 'Project', title: 'SoundAsk', subtitle: 'Audio extension', keywords: 'stt' },
      { id: '2', group: 'Action', title: 'Theme: NEON-DUSK', subtitle: 'Cyan preset', keywords: 'color' },
      { id: '3', group: 'Page', title: 'Open Resume Dossier', subtitle: '/resume', keywords: 'cv' },
    ];

    expect(rankPaletteItems(items, 'sndsk')[0]?.id).toBe('1');
    expect(rankPaletteItems(items, 'neon')[0]?.id).toBe('2');
  });
});
