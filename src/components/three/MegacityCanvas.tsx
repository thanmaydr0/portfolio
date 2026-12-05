'use client';

import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import type { FxTier } from '@/features/perf/detectHardwareTier';
import { CITY_PALETTES } from './themeColors';
import { InstancedBuildings } from './InstancedBuildings';
import { LightTrails } from './LightTrails';
import { RainParticles } from './RainParticles';
import { WetGround } from './WetGround';
import { CityPostProcessing } from './CityPostProcessing';
import { CameraRig } from './CameraRig';
import { HeroFallback } from './HeroFallback';

export interface MegacityCanvasProps {
  tier: FxTier;
  heroSectionId: string;
  isHeroVisible: boolean;
}

function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ??
        canvas.getContext('webgl') ??
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

export default function MegacityCanvas({
  tier,
  heroSectionId,
  isHeroVisible,
}: MegacityCanvasProps) {
  const theme = useThemeStore((s) => s.theme);
  const palette = CITY_PALETTES[theme];

  const [webglOk, setWebglOk] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [canvasEl, setCanvasEl] = useState<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      setWebglOk(isWebGLAvailable());
      setTabHidden(document.hidden);
    });
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  useEffect(() => {
    if (!canvasEl) return;
    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', onLost);
    canvasEl.addEventListener('webglcontextrestored', onRestored);
    return () => {
      canvasEl.removeEventListener('webglcontextlost', onLost);
      canvasEl.removeEventListener('webglcontextrestored', onRestored);
    };
  }, [canvasEl]);

  if (!webglOk || contextLost) {
    return <HeroFallback mode="low" />;
  }

  const dpr: [number, number] = tier === 'ULTRA' ? [1, 2] : [1, 1.5];
  const frameloop = isHeroVisible && !tabHidden ? 'always' : 'demand';

  return (
    <Canvas
      aria-hidden="true"
      className="h-full w-full"
      dpr={dpr}
      frameloop={frameloop}
      camera={{ position: [0, 3.2, 24], fov: 52, near: 0.2, far: 140 }}
      gl={{ antialias: false, powerPreference: 'high-performance', alpha: false }}
      onCreated={({ gl }) => {
        setCanvasEl(gl.domElement);
      }}
    >
      <color attach="background" args={[palette.fog]} />
      <fogExp2 attach="fog" args={[palette.fog, 0.022]} />

      <ambientLight intensity={0.45} color={palette.tertiary} />
      <directionalLight position={[12, 24, 10]} intensity={0.75} color={palette.secondary} />

      <CameraRig heroSectionId={heroSectionId} palette={palette} />
      <InstancedBuildings palette={palette} count={tier === 'ULTRA' ? 200 : 140} />
      <LightTrails palette={palette} count={tier === 'ULTRA' ? 84 : 52} />
      <RainParticles palette={palette} count={tier === 'ULTRA' ? 1100 : 650} />
      <WetGround tier={tier} palette={palette} />
      <CityPostProcessing tier={tier} />
    </Canvas>
  );
}
