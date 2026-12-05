'use client';

import Link from 'next/link';
import { Menu, Palette, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { Profile } from '@/content/schemas';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { useFxTier } from '@/features/perf/useFxTier';
import { MobileMenu } from './MobileMenu';

export function Header({ profile }: { profile: Profile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, cycleTheme } = useThemeStore();
  const { effectiveTier, cycleTier } = useFxTier();

  const navItems = profile.sections.slice(0, 6);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-void)]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="group flex items-center gap-2.5 font-mono text-sm font-bold tracking-wider uppercase"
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

          <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
            {navItems.map((sec) => (
              <Link
                key={sec.id}
                href={sec.href}
                className="link-scan font-mono text-xs tracking-wider whitespace-nowrap text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)]"
              >
                <span className="mr-1 text-[var(--accent-primary)]">{sec.index}</span>
                {sec.subtitle}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cycleTheme}
              aria-label={`Switch theme (current: ${theme})`}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)]"
            >
              <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">{theme}</span>
            </button>

            <button
              type="button"
              onClick={cycleTier}
              aria-label={`Cycle FX tier (current: ${effectiveTier})`}
              className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              <span>FX:{effectiveTier}</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="chamfer-sm inline-flex cursor-pointer items-center justify-center border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-2 text-[var(--text-primary)] hover:border-[var(--accent-primary)] lg:hidden"
            >
              <Menu className="h-4 w-4" />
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
