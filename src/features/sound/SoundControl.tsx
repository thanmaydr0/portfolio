'use client';

import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSoundStore } from './soundStore';

export function SoundControl({ compactOnMobile = false }: { compactOnMobile?: boolean }) {
  const { enabled, volume, ambientEnabled, toggleEnabled, setVolume, setAmbientEnabled } =
    useSoundStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <div ref={wrapRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => void toggleEnabled()}
        onContextMenu={(e) => {
          e.preventDefault();
          setMenuOpen((v) => !v);
        }}
        aria-label={`Toggle sound effects (currently ${enabled ? 'ON' : 'OFF'})`}
        aria-pressed={enabled}
        className={`chamfer-sm inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2 py-1.5 font-mono text-[11px] whitespace-nowrap uppercase transition-colors hover:border-[var(--accent-primary)] ${
          enabled ? 'border-[var(--border-accent)] text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'
        }`}
      >
        {enabled ? (
          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span className={compactOnMobile ? 'hidden xl:inline' : ''}>
          {enabled ? 'SND:ON' : 'SND:OFF'}
        </span>
      </button>

      <button
        type="button"
        aria-label="Audio settings"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
        className="ml-0.5 hidden cursor-pointer border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-1 py-1.5 font-mono text-[10px] text-[var(--text-muted)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] xl:inline-flex"
      >
        ▾
      </button>

      {menuOpen && (
        <div
          role="dialog"
          aria-label="Audio controls"
          className="chamfer-sm absolute top-full right-0 z-50 mt-2 w-56 border border-[var(--border-accent)] bg-[var(--bg-panel)] p-3 font-mono text-xs shadow-[var(--glow-primary)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
            <span className="text-[10px] text-[var(--accent-primary)] uppercase">
              SYNTH // AUDIO
            </span>
            <button
              type="button"
              onClick={() => void toggleEnabled()}
              className="cursor-pointer border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] uppercase hover:border-[var(--accent-primary)]"
            >
              {enabled ? 'Mute' : 'Enable'}
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            <label className="block space-y-1">
              <span className="flex justify-between text-[10px] text-[var(--text-muted)] uppercase">
                <span>Master Vol</span>
                <span>{Math.round(volume * 100)}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                onChange={(e) => setVolume(Number(e.target.value) / 100)}
                className="w-full accent-[var(--accent-primary)]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Ambient Drone</span>
              <input
                type="checkbox"
                checked={ambientEnabled}
                onChange={(e) => setAmbientEnabled(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
