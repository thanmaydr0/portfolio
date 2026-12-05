'use client';

import { useMemo } from 'react';
import * as THREE from 'three';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import type { FxTier } from '@/features/perf/detectHardwareTier';

export function CityPostProcessing({ tier }: { tier: FxTier }) {
  const chromaticOffset = useMemo(() => new THREE.Vector2(0.0007, 0.0007), []);

  if (tier !== 'ULTRA' && tier !== 'HIGH') return null;

  if (tier === 'HIGH') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.65} mipmapBlur intensity={0.75} radius={0.6} />
        <Vignette eskil={false} offset={0.22} darkness={0.65} />
      </EffectComposer>
    );
  }

  return (
    <EffectComposer multisampling={0}>
      <Bloom luminanceThreshold={0.55} mipmapBlur intensity={1.05} radius={0.7} />
      <ChromaticAberration
        offset={chromaticOffset}
        radialModulation={true}
        modulationOffset={0.45}
      />
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.18} />
      <Vignette eskil={false} offset={0.2} darkness={0.72} />
    </EffectComposer>
  );
}
