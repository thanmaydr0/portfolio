'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CornerDownLeft, Terminal as TerminalIcon } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { useEasterEggStore } from '@/features/easter/easterEggStore';
import { useFxTier } from '@/features/perf/useFxTier';
import { useSoundStore } from '@/features/sound/soundStore';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { getTabCompletion } from './commandParser';
import { MatrixRainBox } from './MatrixRainBox';
import { executeTerminalCommand, type TerminalEntry } from './terminalCommands';
import { useTerminalStore } from './terminalStore';
import { buildVirtualFs, type TerminalContextData } from './virtualFs';

const QUICK_CHIPS = [
  'help',
  'whoami',
  'neofetch',
  'ls',
  'projects',
  'skills',
  'sudo hire me',
  'matrix',
  'hack',
  'clear',
];

function HackProgressLines() {
  const { reducedMotion } = useFxTier();
  const [step, setStep] = useState(reducedMotion ? 3 : 0);

  useEffect(() => {
    if (reducedMotion) return;
    const t1 = window.setTimeout(() => setStep(1), 450);
    const t2 = window.setTimeout(() => setStep(2), 950);
    const t3 = window.setTimeout(() => setStep(3), 1450);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion]);

  return (
    <div className="space-y-1 text-xs text-[var(--accent-tertiary)]">
      <p>[##........] 24% — Scanning public projects index...</p>
      {step >= 1 && <p>[#####.....] 58% — Verifying TypeScript strictness...</p>}
      {step >= 2 && <p>[########..] 89% — Mounting harmless portfolio payload...</p>}
      {step >= 3 && (
        <p className="font-semibold text-emerald-400">
          [##########] 100% — ACCESS_GRANTED // JUST_KIDDING — WELCOME_RECRUITER
        </p>
      )}
    </div>
  );
}

interface TerminalShellProps {
  data: TerminalContextData;
  mode: 'overlay' | 'page';
  onRequestClose?: () => void;
}

export function TerminalShell({ data, mode, onRequestClose }: TerminalShellProps) {
  const router = useRouter();
  const { theme, setTheme } = useThemeStore();
  const { effectiveTier, setTier } = useFxTier();
  const { enabled: soundEnabled, setEnabled: setSound } = useSoundStore();
  const { discovered: discoveredEggs, unlockEgg } = useEasterEggStore();
  const { history, pushHistory } = useTerminalStore();

  const fs = useMemo(() => buildVirtualFs(data), [data]);
  const projectSlugs = useMemo(() => data.projects.map((p) => p.slug), [data.projects]);

  const [cwd, setCwd] = useState('/');
  const [input, setInput] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [candidates, setCandidates] = useState<string[]>([]);
  const [entries, setEntries] = useState<TerminalEntry[]>(() => [
    {
      id: 0,
      kind: 'accent',
      lines: [
        `AKIRA//DR ROOT_SHELL v1.0 — Virtual FS mounted (${data.projects.length} projects, ${data.semesters.length} semesters).`,
        'Type "help" for commands, Tab to autocomplete, Up/Down for history.',
      ],
    },
  ]);

  const seqRef = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  const runCommand = useCallback(
    async (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      pushHistory(trimmed);
      setHistoryIndex(-1);
      setCandidates([]);

      const nextId = seqRef.current++;
      const res = await executeTerminalCommand(
        trimmed,
        {
          cwd,
          setCwd,
          fs,
          data,
          history: [...history, trimmed],
          theme,
          fxTier: effectiveTier,
          soundEnabled,
          discoveredEggs,
          setTheme: (nextTheme) => setTheme(nextTheme),
          setFxTier: (nextTier) => setTier(nextTier),
          setSound,
          unlockEgg,
          navigate: (href) => router.push(href),
          closeOverlay: () => {
            if (mode === 'overlay') onRequestClose?.();
            else router.push('/');
          },
          clearOutput: () => setEntries([]),
        },
        nextId,
      );

      if (res) {
        setEntries((prev) => [...prev, res]);
      }
      setInput('');
    },
    [
      cwd,
      fs,
      data,
      history,
      theme,
      effectiveTier,
      soundEnabled,
      discoveredEggs,
      setTheme,
      setTier,
      setSound,
      unlockEgg,
      router,
      mode,
      onRequestClose,
      pushHistory,
    ],
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void runCommand(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const res = getTabCompletion(input, cwd, fs, projectSlugs);
      setInput(res.completed);
      setCandidates(res.candidates.length > 1 ? res.candidates.slice(0, 12) : []);
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInput(history[nextIdx] ?? '');
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      if (historyIndex >= history.length - 1) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        const nextIdx = historyIndex + 1;
        setHistoryIndex(nextIdx);
        setInput(history[nextIdx] ?? '');
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      setEntries([]);
    }
  };

  return (
    <div
      onClick={focusInput}
      className="chamfer-md flex flex-col border border-[var(--border-accent)] bg-[var(--bg-void)]/98 font-mono text-xs text-[var(--text-primary)] shadow-[var(--glow-primary)]"
    >
      {/* Shell Top Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-2.5 text-[11px]">
        <span className="inline-flex items-center gap-2 text-[var(--accent-primary)] uppercase">
          <TerminalIcon className="h-3.5 w-3.5" aria-hidden="true" />
          AKIRA//SHELL · {cwd}
        </span>
        <span className="text-[var(--text-muted)]">BACKTICK (`) · TAB · ESC</span>
      </div>

      {/* Live Output Log */}
      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Terminal output"
        className={`space-y-3 overflow-y-auto p-4 ${
          mode === 'overlay' ? 'h-[48dvh] sm:h-[52dvh]' : 'min-h-[380px] max-h-[60dvh]'
        }`}
      >
        {entries.map((entry) => (
          <div key={entry.id} className="space-y-1">
            {entry.command && (
              <p className="text-[var(--text-muted)]">
                <span className="text-[var(--accent-primary)]">akira@node</span>:{entry.cwd ?? '/'}${' '}
                <span className="text-[var(--text-primary)]">{entry.command}</span>
              </p>
            )}

            <div
              className={
                entry.kind === 'error'
                  ? 'whitespace-pre-wrap text-[var(--danger)]'
                  : entry.kind === 'accent'
                    ? 'whitespace-pre-wrap text-[var(--accent-primary)]'
                    : entry.kind === 'ascii'
                      ? 'overflow-x-auto whitespace-pre text-[var(--accent-tertiary)]'
                      : 'whitespace-pre-wrap text-[var(--text-primary)]/90'
              }
            >
              {entry.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
            </div>

            {entry.kind === 'matrix' && <MatrixRainBox />}
            {entry.kind === 'hack' && <HackProgressLines />}

            {entry.links && entry.links.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {entry.links.map((lnk) =>
                  lnk.external ? (
                    <a
                      key={lnk.href}
                      href={lnk.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="border border-[var(--border-accent)] bg-[var(--bg-panel)] px-2.5 py-1 text-[11px] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/15"
                    >
                      {lnk.label} ↗
                    </a>
                  ) : (
                    <Link
                      key={lnk.href}
                      href={lnk.href}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (mode === 'overlay') onRequestClose?.();
                      }}
                      className="border border-[var(--border-accent)] bg-[var(--bg-panel)] px-2.5 py-1 text-[11px] text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/15"
                    >
                      {lnk.label} &gt;
                    </Link>
                  ),
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Autocomplete Candidates */}
      {candidates.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-panel)]/70 px-4 py-1.5 text-[10px] text-[var(--accent-tertiary)]">
          <span>COMPLETIONS:</span>
          {candidates.map((cand) => (
            <button
              key={cand}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const parts = input.trim().split(/\s+/);
                const next = parts.length <= 1 ? `${cand} ` : `${parts.slice(0, -1).join(' ')} ${cand} `;
                setInput(next);
                setCandidates([]);
                focusInput();
              }}
              className="cursor-pointer border border-[var(--border-subtle)] px-1.5 py-0.5 hover:border-[var(--accent-primary)]"
            >
              {cand}
            </button>
          ))}
        </div>
      )}

      {/* Quick Command Chips (great on mobile touchscreens) */}
      <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-panel)]/50 px-3 py-2">
        {QUICK_CHIPS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              void runCommand(chip);
            }}
            className="cursor-pointer border border-[var(--border-subtle)] bg-[var(--bg-void)] px-2 py-0.5 text-[10px] text-[var(--text-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Prompt Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[var(--border-accent)]/60 bg-[var(--bg-panel)] px-3 py-2.5"
      >
        <label htmlFor={`terminal-input-${mode}`} className="sr-only">
          Terminal command input
        </label>
        <span aria-hidden="true" className="shrink-0 text-[var(--accent-primary)]">
          akira:{cwd}$
        </span>
        <input
          id={`terminal-input-${mode}`}
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={mode === 'overlay'}
          placeholder="type 'help' or 'sudo hire me'..."
          className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:outline-none sm:text-xs"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="inline-flex shrink-0 cursor-pointer items-center gap-1 border border-[var(--border-accent)] bg-[var(--accent-primary)]/15 px-2.5 py-1 text-[11px] text-[var(--accent-primary)] uppercase hover:bg-[var(--accent-primary)] hover:text-[var(--accent-contrast)]"
        >
          <span>Run</span>
          <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
