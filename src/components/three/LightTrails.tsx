'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CityPalette } from './themeColors';

interface LightTrailsProps {
  palette: CityPalette;
  count?: number;
}

interface TrailAgent {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  offset: number;
  length: number;
  isPrimary: boolean;
}

export function LightTrails({ palette, count = 72 }: LightTrailsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const lookVec = useMemo(() => new THREE.Vector3(), []);

  const { geometry, material, agents } = useMemo(() => {
    const geom = new THREE.BoxGeometry(0.14, 0.08, 1.8);
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      toneMapped: false,
    });

    const lanes: THREE.CatmullRomCurve3[] = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.6, 1.2, 35),
        new THREE.Vector3(-2.8, 1.5, 5),
        new THREE.Vector3(-2.2, 2.0, -35),
        new THREE.Vector3(-3.0, 2.6, -85),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(2.8, 2.8, -85),
        new THREE.Vector3(2.4, 2.2, -30),
        new THREE.Vector3(3.1, 1.8, 8),
        new THREE.Vector3(2.6, 1.4, 35),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.2, 6.5, 35),
        new THREE.Vector3(-3.6, 7.2, -15),
        new THREE.Vector3(-4.5, 8.0, -85),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(4.3, 9.0, -85),
        new THREE.Vector3(3.9, 8.2, -18),
        new THREE.Vector3(4.4, 7.5, 35),
      ]),
    ];

    const list: TrailAgent[] = [];
    for (let i = 0; i < count; i++) {
      const curve = lanes[i % lanes.length]!;
      const rand = ((i * 9301 + 49297) % 233280) / 233280;
      list.push({
        curve,
        speed: 0.055 + rand * 0.08,
        offset: (i / count + rand * 0.2) % 1,
        length: 0.9 + rand * 1.4,
        isPrimary: i % 3 !== 0,
      });
    }

    return { geometry: geom, material: mat, agents: list };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const cPrimary = new THREE.Color(palette.primary).multiplyScalar(2.2);
    const cSecondary = new THREE.Color(palette.secondary).multiplyScalar(2.0);
    agents.forEach((a, idx) => {
      mesh.setColorAt(idx, a.isPrimary ? cPrimary : cSecondary);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [agents, palette]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const elapsed = state.clock.elapsedTime;

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i]!;
      const t = (a.offset + elapsed * a.speed) % 1;
      a.curve.getPointAt(t, posVec);
      a.curve.getPointAt((t + 0.01) % 1, lookVec);

      dummy.position.copy(posVec);
      dummy.lookAt(lookVec);
      dummy.scale.set(1, 1, a.length);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} frustumCulled={false} />;
}
