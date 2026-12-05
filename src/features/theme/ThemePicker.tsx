'use client';

import { Check, Palette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useThemeStore } from './ThemeProvider';
import { THEMES } from './themes';

export function ThemePicker() {
  const { theme, setTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Switch theme (current: ${theme})`}
        className="chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap text-[var(--text-primary)] uppercase hover:border-[var(--accent-primary)] sm:px-2.5"
      >
        <Palette className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
        <span className="hidden xl:inline">{theme}</span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Color themes"
          className="chamfer-sm absolute top-full right-0 z-50 mt-2 w-60 border border-[var(--border-accent)] bg-[var(--bg-panel)] p-2 font-mono text-xs shadow-[var(--glow-primary)]"
        >
          <p className="border-b border-[var(--border-subtle)] px-2 pb-1.5 text-[10px] tracking-wider text-[var(--accent-primary)] uppercase">
            THEME_PRESETS
          </p>
          <div className="mt-1.5 space-y-1">
            {THEMES.map((item) => {
              const active = item.id === theme;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTheme(item.id, {
                      x: rect.left + rect.width / 2,
                      y: rect.top + rect.height / 2,
                    });
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-1.5 text-left transition-colors hover:bg-[var(--bg-elevated)] ${
                    active ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border border-white/25"
                      style={{
                        background: `linear-gradient(135deg, ${item.primaryHex} 50%, ${item.secondaryHex} 50%)`,
                      }}
                    />
                    <span>
                      <span className="block text-[11px] font-semibold">{item.id}</span>
                      <span className="block text-[9px] text-[var(--text-muted)]">
                        {item.codename}
                      </span>
                    </span>
                  </span>
                  {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
