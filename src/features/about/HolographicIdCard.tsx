'use client';

import { Compass, ShieldCheck } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from 'react';
import type { Profile } from '@/content/schemas';
import { Chip } from '@/components/ui';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { CyberAvatarSvg } from './CyberAvatarSvg';

interface DeviceOrientationWithPerm {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

function subscribeCoarsePointer(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(pointer: coarse)');
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getGyroSupportedSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse && 'DeviceOrientationEvent' in window;
}

export function HolographicIdCard({ profile }: { profile: Profile }) {
  const { effectiveTier, reducedMotion, fxEnabled } = usePerformanceTier();
  const cardRef = useRef<HTMLDivElement>(null);
  const gyroSupported = useSyncExternalStore(
    subscribeCoarsePointer,
    getGyroSupportedSnapshot,
    () => false,
  );
  const [gyroActive, setGyroActive] = useState(false);
  const [gyroMessage, setGyroMessage] = useState<string | null>(null);

  const allowDynamicTilt =
    fxEnabled && !reducedMotion && effectiveTier !== 'LOW' && effectiveTier !== 'OFF';

  const applyTiltVars = useCallback((normX: number, normY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const cx = Math.max(-1, Math.min(1, normX));
    const cy = Math.max(-1, Math.min(1, normY));
    el.style.setProperty('--holo-rx', `${(-cy * 9).toFixed(2)}deg`);
    el.style.setProperty('--holo-ry', `${(cx * 11).toFixed(2)}deg`);
    el.style.setProperty('--foil-x', `${(50 + cx * 38).toFixed(1)}%`);
    el.style.setProperty('--foil-y', `${(50 + cy * 38).toFixed(1)}%`);
    el.style.setProperty('--foil-angle', `${(125 + cx * 45 + cy * 25).toFixed(1)}deg`);
  }, []);

  const resetTiltVars = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--holo-rx', '0deg');
    el.style.setProperty('--holo-ry', '0deg');
    el.style.setProperty('--foil-x', '50%');
    el.style.setProperty('--foil-y', '50%');
    el.style.setProperty('--foil-angle', '125deg');
  }, []);

  useEffect(() => {
    if (!gyroActive || !allowDynamicTilt) return;

    const onOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;
      const nx = e.gamma / 35;
      const ny = (e.beta - 45) / 35;
      applyTiltVars(nx, ny);
    };

    window.addEventListener('deviceorientation', onOrientation, { passive: true });
    return () => {
      window.removeEventListener('deviceorientation', onOrientation);
      resetTiltVars();
    };
  }, [gyroActive, allowDynamicTilt, applyTiltVars, resetTiltVars]);

  const handleToggleGyro = async () => {
    if (gyroActive) {
      setGyroActive(false);
      setGyroMessage(null);
      return;
    }

    try {
      const ctor = window.DeviceOrientationEvent as unknown as DeviceOrientationWithPerm | undefined;
      if (ctor && typeof ctor.requestPermission === 'function') {
        const result = await ctor.requestPermission();
        if (result !== 'granted') {
          setGyroMessage('Sensor permission denied');
          return;
        }
      }
      setGyroMessage(null);
      setGyroActive(true);
    } catch {
      setGyroMessage('Gyroscope unavailable');
    }
  };

  const handlePointerMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!allowDynamicTilt || gyroActive) return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    applyTiltVars(nx, ny);
  };

  return (
    <div style={{ perspective: allowDynamicTilt ? '1000px' : undefined }} className="w-full">
      <div
        ref={cardRef}
        onMouseMove={handlePointerMove}
        onMouseLeave={resetTiltVars}
        style={{
          ['--holo-rx' as string]: '0deg',
          ['--holo-ry' as string]: '0deg',
          ['--foil-x' as string]: '50%',
          ['--foil-y' as string]: '50%',
          ['--foil-angle' as string]: '125deg',
          transform: allowDynamicTilt
            ? 'rotateX(var(--holo-rx)) rotateY(var(--holo-ry))'
            : undefined,
          transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="chamfer-lg relative overflow-hidden border border-[var(--border-accent)] bg-[var(--bg-panel)] p-5 shadow-[var(--glow-primary)] sm:p-6"
      >
        {/* Holographic Foil Prism Gradient Overlay */}
        {fxEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 mix-blend-screen"
            style={{
              background:
                effectiveTier === 'LOW'
                  ? 'linear-gradient(125deg, rgba(255,42,75,0.12), rgba(0,229,255,0.1) 50%, rgba(255,122,26,0.12))'
                  : 'radial-gradient(circle at var(--foil-x) var(--foil-y), rgba(0,229,255,0.22), transparent 54%), linear-gradient(var(--foil-angle), rgba(255,42,75,0.18) 0%, rgba(255,176,0,0.12) 32%, rgba(0,229,255,0.2) 65%, rgba(168,85,247,0.16) 100%)',
            }}
          />
        )}

        {/* Micro security pattern border & header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 font-mono text-[10px] tracking-[0.2em] uppercase">
          <span className="inline-flex items-center gap-1.5 text-[var(--accent-primary)]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            OPERATOR_ID // {profile.identity.alias}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-muted)]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"
            />
            {profile.purpose.availabilityBadge}
          </span>
        </div>

        {/* Identity Body */}
        <div className="relative z-10 mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          <CyberAvatarSvg alias={profile.identity.alias} />

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <p className="font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
                SEM_0{profile.education.currentSemester} · CLASS_{profile.education.expectedGraduationYear}
              </p>
              <h3 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {profile.identity.displayName}
              </h3>
              <p className="font-mono text-xs text-[var(--accent-tertiary)]">
                {profile.purpose.targetRoles.slice(0, 3).join(' · ')}
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Chip tone="accent">{profile.education.degree}</Chip>
              {profile.education.clubs.map((club) => (
                <Chip key={club} tone="info">
                  {club}
                </Chip>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom optical strip & Mobile Gyro opt-in */}
        <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3 font-mono text-[10px] text-[var(--text-muted)]">
          <div className="space-y-0.5">
            <p className="tracking-widest uppercase">
              COMMS: {profile.identity.languages.join(' / ')}
            </p>
            <p className="text-[9px] text-[var(--text-muted)]/80">
              LOC // RESTRICTED · CLEARANCE: NO_DATA_ENTRY
            </p>
          </div>

          {gyroSupported && allowDynamicTilt && (
            <button
              type="button"
              onClick={handleToggleGyro}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--border-accent)] bg-[var(--bg-void)]/80 px-2 py-1 text-[10px] text-[var(--accent-primary)] uppercase hover:bg-[var(--accent-primary)]/15"
            >
              <Compass className="h-3 w-3" aria-hidden="true" />
              {gyroActive ? 'Gyro: On' : 'Enable Gyro'}
            </button>
          )}
        </div>

        {gyroMessage && (
          <p className="relative z-10 mt-2 font-mono text-[10px] text-[var(--accent-secondary)]">
            {gyroMessage}
          </p>
        )}
      </div>
    </div>
  );
}
