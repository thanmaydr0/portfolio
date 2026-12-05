'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Command,
  Copy,
  FileText,
  FolderGit2,
  Palette,
  Search,
  Sparkles,
  Terminal,
  Volume2,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react';
import type { Profile, ProjectFrontmatter } from '@/content/schemas';
import { useFxTier } from '@/features/perf/useFxTier';
import { useProjectFilterStore } from '@/features/projects/projectFilterStore';
import type { SkillGraphNode } from '@/features/skills/buildSkillGraph';
import { useSoundStore } from '@/features/sound/soundStore';
import { useTerminalStore } from '@/features/terminal/terminalStore';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { THEMES } from '@/features/theme/themes';
import { MOTION_DURATIONS, MOTION_EASINGS } from '@/lib/motion';
import { rankPaletteItems, type PaletteSearchItem } from './fuzzySearch';
import { usePaletteStore } from './paletteStore';

interface PaletteActionItem extends PaletteSearchItem {
  perform: () => void;
}

interface CommandPaletteProps {
  profile: Profile;
  projects: ProjectFrontmatter[];
  skills: SkillGraphNode[];
}

export function CommandPalette({ profile, projects, skills }: CommandPaletteProps) {
  const router = useRouter();
  const { isOpen, setOpen, toggleOpen } = usePaletteStore();
  const { reducedMotion, cycleTier } = useFxTier();
  const { setTheme } = useThemeStore();
  const { toggleEnabled: toggleSound, enabled: soundEnabled } = useSoundStore();
  const { setOpen: setTerminalOpen } = useTerminalStore();
  const applySkillFilter = useProjectFilterStore((s) => s.applySkillFilter);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuery('');
        setActiveIndex(0);
        toggleOpen();
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault();
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, toggleOpen, setOpen]);

  const items = useMemo<PaletteActionItem[]>(() => {
    const out: PaletteActionItem[] = [];

    // 1. Core Actions
    out.push({
      id: 'act-terminal',
      group: 'Action',
      title: 'Open Interactive Terminal',
      subtitle: 'Toggle root shell overlay (` backtick)',
      keywords: 'shell cli bash console terminal',
      perform: () => {
        setOpen(false);
        setTerminalOpen(true);
      },
    });

    out.push({
      id: 'act-copy-email',
      group: 'Action',
      title: 'Copy Email Address',
      subtitle: profile.contact.email,
      keywords: 'mail contact clipboard copy',
      perform: () => {
        void navigator.clipboard?.writeText(profile.contact.email).catch(() => undefined);
        setCopiedNotice(true);
        window.setTimeout(() => setCopiedNotice(false), 1600);
      },
    });

    out.push({
      id: 'act-fx',
      group: 'Action',
      title: 'Cycle FX Performance Tier',
      subtitle: 'ULTRA -> HIGH -> LOW -> OFF',
      keywords: 'performance fps quality gpu fx',
      perform: () => {
        cycleTier();
        setOpen(false);
      },
    });

    out.push({
      id: 'act-sound',
      group: 'Action',
      title: soundEnabled ? 'Mute Web Audio Synth' : 'Enable Web Audio Synth',
      subtitle: 'Toggle synthesized UI blips & ambient drone',
      keywords: 'audio mute sound volume synth',
      perform: () => {
        void toggleSound();
        setOpen(false);
      },
    });

    for (const preset of THEMES) {
      out.push({
        id: `act-theme-${preset.id}`,
        group: 'Action',
        title: `Theme: ${preset.id}`,
        subtitle: `${preset.label} — ${preset.codename}`,
        keywords: `color palette switch theme ${preset.label} ${preset.codename}`,
        perform: () => {
          setTheme(preset.id);
          setOpen(false);
        },
      });
    }

    // 2. Pages & Home Sections
    out.push(
      {
        id: 'page-resume',
        group: 'Page',
        title: 'Open Resume Dossier',
        subtitle: '/resume',
        keywords: 'cv pdf download resume',
        perform: () => {
          setOpen(false);
          router.push('/resume');
        },
      },
      {
        id: 'page-projects',
        group: 'Page',
        title: 'All Projects Index',
        subtitle: '/projects',
        keywords: 'missions catalog projects',
        perform: () => {
          setOpen(false);
          router.push('/projects');
        },
      },
      {
        id: 'page-terminal',
        group: 'Page',
        title: 'Full Terminal Route',
        subtitle: '/terminal',
        keywords: 'shell full page terminal',
        perform: () => {
          setOpen(false);
          router.push('/terminal');
        },
      },
      {
        id: 'page-credits',
        group: 'Page',
        title: 'Credits & Stack Attribution',
        subtitle: '/credits',
        keywords: 'attributions licenses fonts',
        perform: () => {
          setOpen(false);
          router.push('/credits');
        },
      },
    );

    for (const sec of profile.sections.slice(0, 6)) {
      out.push({
        id: `sec-${sec.id}`,
        group: 'Page',
        title: `${sec.index} // ${sec.subtitle}`,
        subtitle: sec.codename,
        keywords: `section jump scroll ${sec.codename} ${sec.subtitle}`,
        perform: () => {
          setOpen(false);
          router.push(sec.href);
        },
      });
    }

    // 3. Projects (all 24)
    for (const p of projects) {
      out.push({
        id: `proj-${p.slug}`,
        group: 'Project',
        title: p.title,
        subtitle: `${p.codename} · ${p.tier} · ${p.stack.slice(0, 3).join(', ')}`,
        keywords: `${p.slug} ${p.stack.join(' ')} ${p.tags.join(' ')} ${p.domains.join(' ')}`,
        perform: () => {
          setOpen(false);
          router.push(`/projects/${p.slug}`);
        },
      });
    }

    // 4. Skills
    for (const skill of skills) {
      out.push({
        id: `skill-${skill.id}`,
        group: 'Skill',
        title: `Skill: ${skill.label}`,
        subtitle: `${skill.level} · ${skill.projects.length} missions`,
        keywords: `skill neural filter ${skill.cluster} ${skill.level}`,
        perform: () => {
          setOpen(false);
          if (skill.filterTarget) {
            applySkillFilter(skill.filterTarget, skill.label);
            router.push('/#projects');
          } else {
            router.push('/#skills');
          }
        },
      });
    }

    return out;
  }, [
    profile,
    projects,
    skills,
    soundEnabled,
    setOpen,
    setTerminalOpen,
    cycleTier,
    toggleSound,
    setTheme,
    router,
    applySkillFilter,
  ]);

  const results = useMemo(() => rankPaletteItems(items, query), [items, query]);
  const safeActiveIndex = results.length > 0 ? Math.min(activeIndex, results.length - 1) : -1;
  const activeItem = safeActiveIndex >= 0 ? results[safeActiveIndex] : undefined;

  const moveSelection = useCallback(
    (nextIndex: number) => {
      if (results.length === 0) return;
      const wrapped = (nextIndex + results.length) % results.length;
      setActiveIndex(wrapped);
      optionRefs.current[wrapped]?.scrollIntoView({ block: 'nearest' });
    },
    [results.length],
  );

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveSelection(safeActiveIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveSelection(safeActiveIndex - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveSelection(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveSelection(results.length - 1);
    } else if (e.key === 'Enter' && activeItem) {
      e.preventDefault();
      activeItem.perform();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.08 : MOTION_DURATIONS.fast }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 backdrop-blur-sm sm:pt-24"
        >
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{
              duration: reducedMotion ? 0.08 : MOTION_DURATIONS.fast,
              ease: MOTION_EASINGS.hud,
            }}
            onClick={(e) => e.stopPropagation()}
            className="chamfer-md w-full max-w-2xl overflow-hidden border border-[var(--border-accent)] bg-[var(--bg-panel)] font-mono shadow-[var(--glow-primary)]"
          >
            {/* Search Combobox Header */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-void)] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
              <label htmlFor="command-palette-input" className="sr-only">
                Search pages, projects, skills, and actions
              </label>
              <input
                id="command-palette-input"
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={isOpen}
                aria-controls="command-palette-listbox"
                aria-autocomplete="list"
                aria-activedescendant={activeItem ? `palette-opt-${activeItem.id}` : undefined}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleInputKeyDown}
                autoFocus
                placeholder="Jump to project, switch theme, run command..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none"
              />
              {copiedNotice && (
                <span className="border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] text-emerald-300 uppercase">
                  Email Copied
                </span>
              )}
              <kbd className="border border-[var(--border-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                ESC
              </kbd>
            </div>

            {/* Results Listbox */}
            <div
              id="command-palette-listbox"
              role="listbox"
              aria-label="Command palette results"
              className="max-h-[55dvh] divide-y divide-[var(--border-subtle)]/40 overflow-y-auto p-1.5"
            >
              {results.length === 0 ? (
                <p className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                  No matching commands, projects, or skills for &ldquo;{query}&rdquo;.
                </p>
              ) : (
                results.map((item, idx) => {
                  const selected = idx === safeActiveIndex;
                  return (
                    <button
                      key={item.id}
                      id={`palette-opt-${item.id}`}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => item.perform()}
                      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2.5 text-left transition-colors ${
                        selected
                          ? 'bg-[var(--accent-primary)]/15 text-[var(--text-primary)]'
                          : 'text-[var(--text-primary)]/90 hover:bg-[var(--bg-elevated)]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="shrink-0 text-[var(--accent-primary)]">
                          {item.id.includes('theme') ? (
                            <Palette className="h-4 w-4" aria-hidden="true" />
                          ) : item.id.includes('terminal') ? (
                            <Terminal className="h-4 w-4" aria-hidden="true" />
                          ) : item.id.includes('copy') ? (
                            <Copy className="h-4 w-4" aria-hidden="true" />
                          ) : item.id.includes('sound') ? (
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                          ) : item.id.includes('fx') ? (
                            <Sparkles className="h-4 w-4" aria-hidden="true" />
                          ) : item.group === 'Project' ? (
                            <FolderGit2 className="h-4 w-4" aria-hidden="true" />
                          ) : item.group === 'Page' ? (
                            <FileText className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Command className="h-4 w-4" aria-hidden="true" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold">{item.title}</span>
                          <span className="block truncate text-[10px] text-[var(--text-muted)]">
                            {item.subtitle}
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 border border-[var(--border-subtle)] px-1.5 py-0.5 text-[9px] text-[var(--text-muted)] uppercase">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-void)] px-4 py-1.5 text-[10px] text-[var(--text-muted)]">
              <span>ARROWS TO NAVIGATE · ENTER TO RUN</span>
              <span>{results.length} MATCHES</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
