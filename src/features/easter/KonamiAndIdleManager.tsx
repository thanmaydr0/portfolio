'use client';

import { Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Profile } from '@/content/schemas';
import { CITY_PALETTES } from '@/components/three/themeColors';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { EASTER_EGG_CATALOG, useEasterEggStore } from './easterEggStore';

const KONAMI = [
  'arrowup',
  'arrowup',
  'arrowdown',
  'arrowdown',
  'arrowleft',
  'arrowright',
  'arrowleft',
  'arrowright',
  'b',
  'a',
];

const IDLE_TIMEOUT_MS = 60_000;

interface WindowWithSecret extends Window {
  jackIn?: () => string;
  __PORTFOLIO_CONSOLES_GREETED__?: boolean;
}

function IdleRainScreensaver({
  displayName,
  alias,
  onDismiss,
}: {
  displayName: string;
  alias: string;
  onDismiss: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion, fxEnabled } = usePerformanceTier();
  const theme = useThemeStore((s) => s.theme);
  const accentRef = useRef(CITY_PALETTES[theme].primary);

  useEffect(() => {
    accentRef.current = CITY_PALETTES[theme].primary;
  }, [theme]);

  useEffect(() => {
    if (reducedMotion || !fxEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const glyphs = `${alias}01AKIRA//DR`.replace(/\s+/g, '');
    let w = window.innerWidth;
    let h = window.innerHeight;
    let cols = Math.max(12, Math.floor(w / 20));
    let drops = Array.from({ length: cols }, () => Math.random() * 40);
    let rafId = 0;
    let lastDraw = 0;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      cols = Math.max(12, Math.floor(w / 20));
      drops = Array.from({ length: cols }, (_, i) => drops[i] ?? Math.random() * 40);
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = (now: number) => {
      if (!document.hidden && now - lastDraw > 55) {
        lastDraw = now;
        ctx.fillStyle = 'rgba(5, 6, 10, 0.16)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = accentRef.current;
        ctx.font = '14px monospace';
        for (let i = 0; i < drops.length; i++) {
          const ch = glyphs[Math.floor(Math.random() * glyphs.length)] ?? '0';
          const y = (drops[i] ?? 0) * 20;
          ctx.fillText(ch, i * 20, y);
          drops[i] = y > h && Math.random() > 0.94 ? 0 : (drops[i] ?? 0) + 1;
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [alias, reducedMotion, fxEnabled]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Idle digital rain screensaver"
      onClick={onDismiss}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#05060a]/95"
    >
      {!reducedMotion && fxEnabled && (
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      )}
      <div className="relative z-10 border border-[var(--border-accent)] bg-[var(--bg-void)]/90 px-8 py-6 text-center shadow-[var(--glow-primary)]">
        <p className="font-mono text-xs tracking-[0.26em] text-[var(--accent-primary)] uppercase">
          IDLE_SCREENSAVER // {alias}
        </p>
        <p className="mt-2 text-3xl font-bold tracking-wider text-[var(--text-primary)] sm:text-5xl">
          {displayName}
        </p>
        <p className="mt-3 font-mono text-[11px] text-[var(--text-muted)] uppercase">
          Move pointer or press any key to resume session
        </p>
      </div>
    </div>
  );
}

export function KonamiAndIdleManager({ profile }: { profile: Profile }) {
  const { reducedMotion } = usePerformanceTier();
  const { discovered, lastUnlocked, hydrate, unlockEgg, clearToast } = useEasterEggStore();

  const [konamiActive, setKonamiActive] = useState(false);
  const [idleActive, setIdleActive] = useState(false);
  const seqBufferRef = useRef<string[]>([]);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  // Console ASCII greeting & window.jackIn() discovery hook
  useEffect(() => {
    const win = window as WindowWithSecret;
    win.jackIn = () => {
      unlockEgg('console');
      return `DECRYPTED // Welcome to ${profile.identity.alias} console node. Easter egg unlocked!`;
    };

    if (!win.__PORTFOLIO_CONSOLES_GREETED__) {
      win.__PORTFOLIO_CONSOLES_GREETED__ = true;
      // Intentional Easter egg greeting for visitors opening DevTools.
      console.info(
        `%c
   ___   __ __ ____ ___   ___        ____  ___ 
  / _ | / //_//  _// _ \\ / _ |      / __ \\/ _ \\
 / __ |/ ,<  _/ / / , _// __ |     / /_/ / , _/
/_/ |_/_/|_|/___//_/|_|/_/ |_|     \\____/_/|_| 
        `,
        'color:#ff2a4b;font-weight:bold;',
      );
      console.info(
        `[${profile.identity.displayName}] Open to internships — try: backtick (\`) for terminal, "sudo hire me", Konami code, or run window.jackIn() to unlock the DevTools egg.`,
      );
    }

    return () => {
      delete win.jackIn;
    };
  }, [profile.identity.alias, profile.identity.displayName, unlockEgg]);

  // Konami code detector + Screensaver Escape/dismissal
  useEffect(() => {
    let stormTimer: number | null = null;

    const onKeyDown = (e: KeyboardEvent) => {
      if (idleActive) {
        setIdleActive(false);
        return;
      }
      if (e.key === 'Escape' && konamiActive) {
        setKonamiActive(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;

      const key = e.key.toLowerCase();
      const buf = [...seqBufferRef.current, key].slice(-KONAMI.length);
      seqBufferRef.current = buf;

      if (buf.length === KONAMI.length && buf.every((v, i) => v === KONAMI[i])) {
        seqBufferRef.current = [];
        unlockEgg('konami');
        setKonamiActive(true);
        if (stormTimer) window.clearTimeout(stormTimer);
        stormTimer = window.setTimeout(() => setKonamiActive(false), 4000);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (stormTimer) window.clearTimeout(stormTimer);
    };
  }, [idleActive, konamiActive, unlockEgg]);

  // 60s Idle detector for Digital Rain screensaver
  useEffect(() => {
    let idleTimer: number | null = null;

    const armTimer = () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!document.hidden) {
          setIdleActive(true);
          unlockEgg('screensaver');
        }
      }, IDLE_TIMEOUT_MS);
    };

    const onActivity = () => {
      setIdleActive(false);
      armTimer();
    };

    armTimer();
    window.addEventListener('pointermove', onActivity, { passive: true });
    window.addEventListener('pointerdown', onActivity, { passive: true });
    window.addEventListener('wheel', onActivity, { passive: true });
    window.addEventListener('touchstart', onActivity, { passive: true });

    return () => {
      if (idleTimer) window.clearTimeout(idleTimer);
      window.removeEventListener('pointermove', onActivity);
      window.removeEventListener('pointerdown', onActivity);
      window.removeEventListener('wheel', onActivity);
      window.removeEventListener('touchstart', onActivity);
    };
  }, [unlockEgg]);

  // Auto-hide Egg Toast after 3.8s
  useEffect(() => {
    if (!lastUnlocked) return;
    const t = window.setTimeout(() => clearToast(), 3800);
    return () => window.clearTimeout(t);
  }, [lastUnlocked, clearToast]);

  const unlockedMeta = lastUnlocked
    ? EASTER_EGG_CATALOG.find((e) => e.id === lastUnlocked)
    : null;

  return (
    <>
      {/* Konami Non-Strobing Glitch Storm (max 4s) */}
      {konamiActive && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed inset-0 z-[78] flex items-center justify-center p-4"
        >
          {!reducedMotion && (
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-20"
              style={{
                background:
                  'repeating-linear-gradient(180deg, transparent 0px, transparent 6px, var(--accent-primary) 7px, transparent 9px)',
              }}
            />
          )}
          <div className="pointer-events-auto relative chamfer-md border border-[var(--border-accent)] bg-[var(--bg-void)]/95 px-6 py-4 text-center font-mono shadow-[var(--glow-primary)]">
            <p className="text-xs tracking-[0.25em] text-[var(--accent-primary)] uppercase">
              KONAMI_PROTOCOL // OVERRIDE_UNLOCKED
            </p>
            <p className="mt-1 text-sm text-[var(--text-primary)]">
              30 Extra Lives Granted in {profile.identity.alias} Simulation
            </p>
            <button
              type="button"
              onClick={() => setKonamiActive(false)}
              className="mt-3 inline-flex cursor-pointer items-center gap-1 border border-[var(--border-subtle)] px-2.5 py-1 text-[10px] text-[var(--text-muted)] uppercase hover:border-[var(--accent-primary)]"
            >
              <X className="h-3 w-3" aria-hidden="true" />
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Idle Screensaver */}
      {idleActive && (
        <IdleRainScreensaver
          displayName={profile.identity.displayName}
          alias={profile.identity.alias}
          onDismiss={() => setIdleActive(false)}
        />
      )}

      {/* Discovered Egg Toast */}
      {unlockedMeta && (
        <div
          role="status"
          aria-live="polite"
          className="chamfer-sm fixed right-4 bottom-14 z-[82] flex items-center gap-2.5 border border-[var(--border-accent)] bg-[var(--bg-panel)] px-3.5 py-2 font-mono text-xs shadow-[var(--glow-primary)]"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span>
            EGG UNLOCKED: <strong className="text-[var(--accent-primary)]">{unlockedMeta.title}</strong>{' '}
            ({discovered.length}/{EASTER_EGG_CATALOG.length})
          </span>
        </div>
      )}
    </>
  );
}
