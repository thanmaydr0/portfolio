'use client';

import Link from 'next/link';
import { Menu, Search, Sparkles, Terminal } from 'lucide-react';
import { useState } from 'react';
import type { Profile } from '@/content/schemas';
import { EggsBadgeModal } from '@/features/easter/EggsBadgeModal';
import { usePaletteStore } from '@/features/palette/paletteStore';
import { useFxTier } from '@/features/perf/useFxTier';
import { SoundControl } from '@/features/sound/SoundControl';
import { useTerminalStore } from '@/features/terminal/terminalStore';
import { ThemePicker } from '@/features/theme/ThemePicker';
import { MobileMenu } from './MobileMenu';

export function Header({ profile }: { profile: Profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { effectiveTier, cycleTier } = useFxTier();
  const togglePalette = usePaletteStore((s) => s.toggleOpen);
  const toggleTerminal = useTerminalStore((s) => s.toggleOpen);

  const navItems = profile.sections.slice(0, 6);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-void)]/85 backdrop-blur-md print:hidden">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 font-mono text-sm font-bold tracking-wider uppercase"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 28 28"
              className="h-7 w-7 text-[var(--accent-primary)]"
              fill="none"
            >
              <polygon
                points="6,2 26,2 26,22 22,26 2,26 2,6"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M8 10h12M14 10v10" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
              {profile.identity.alias}
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-3.5 lg:flex xl:gap-5">
            {navItems.map((sec) => (
              <Link
                key={sec.id}
                href={sec.href}
                className="link-scan font-mono text-[11px] tracking-wider whitespace-nowrap text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)] xl:text-xs"
              >
                <span className="mr-1 text-[var(--accent-primary)]">{sec.index}</span>
                {sec.subtitle}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={togglePalette}
              aria-label="Open command palette (Ctrl+K)"
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-muted)] uppercase hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <Search className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="hidden xl:inline">Ctrl+K</span>
            </button>

            <button
              type="button"
              onClick={toggleTerminal}
              aria-label="Toggle interactive terminal"
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-muted)] uppercase hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span className="hidden xl:inline">&gt;_</span>
            </button>

            <ThemePicker />

            <div className="hidden md:flex">
              <SoundControl compactOnMobile />
            </div>

            <div className="hidden md:inline-flex">
              <EggsBadgeModal />
            </div>

            <button
              type="button"
              onClick={cycleTier}
              aria-label={`Cycle FX tier (current: ${effectiveTier})`}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)] sm:gap-1.5 sm:px-2.5"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>FX:{effectiveTier}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="chamfer-sm inline-flex cursor-pointer items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2 text-[var(--text-primary)] hover:border-[var(--accent-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={profile.sections}
        alias={profile.identity.alias}
      />
    </>
  );
}
