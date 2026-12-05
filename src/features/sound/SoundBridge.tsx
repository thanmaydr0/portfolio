'use client';

import { useEffect } from 'react';
import { soundEngine } from './soundEngine';
import { useSoundStore } from './soundStore';

export function SoundBridge() {
  const enabled = useSoundStore((s) => s.enabled);
  const ambientEnabled = useSoundStore((s) => s.ambientEnabled);
  const syncFromStorage = useSoundStore((s) => s.syncFromStorage);

  useEffect(() => {
    syncFromStorage();
    return () => soundEngine.dispose();
  }, [syncFromStorage]);

  useEffect(() => {
    if (!enabled) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, [role="button"], [role="option"]')) {
        soundEngine.playClick();
      }
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('button, a, [role="button"]')) {
        soundEngine.playHover();
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        soundEngine.stopDrone();
      } else if (ambientEnabled) {
        soundEngine.startDrone();
      }
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerover', onPointerOver, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled, ambientEnabled]);

  return null;
}
