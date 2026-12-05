'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CityPalette } from './themeColors';

interface RainParticlesProps {
  palette: CityPalette;
  count?: number;
}

export function RainParticles({ palette, count = 900 }: RainParticlesProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { geometry, material, velocities } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const r1 = ((i * 16807) % 2147483647) / 2147483647;
      const r2 = (((i + 17) * 48271) % 2147483647) / 2147483647;
      const r3 = (((i + 53) * 69621) % 2147483647) / 2147483647;

      positions[i * 3] = (r1 - 0.5) * 34;
      positions[i * 3 + 1] = r2 * 26;
      positions[i * 3 + 2] = 30 - r3 * 105;
      speeds[i] = 16 + r1 * 12;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const mat = new THREE.PointsMaterial({
      color: palette.tertiary,
      size: 0.08,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });

    return { geometry: geom, material: mat, velocities: speeds };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  useEffect(() => {
    material.color.set(palette.tertiary);
  }, [material, palette.tertiary]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const attr = geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!attr) return;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const yIdx = i * 3 + 1;
      const y = (arr[yIdx] ?? 0) - (velocities[i] ?? 18) * delta;
      arr[yIdx] = y < 0 ? 26 : y;
    }
    attr.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />;
}
