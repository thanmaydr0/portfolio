'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CityPalette } from './themeColors';

interface InstancedBuildingsProps {
  palette: CityPalette;
  count?: number;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

const VERTEX_SHADER = /* glsl */ `
  attribute float aSeed;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vSeed;
  varying float vFogDepth;

  void main() {
    vUv = uv;
    vSeed = aSeed;
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    vFogDepth = -mvPosition.z;
    vNormal = normalize(normalMatrix * mat3(instanceMatrix) * normal);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uPrimary;
  uniform vec3 uSecondary;
  uniform vec3 uFogColor;
  uniform float uFogDensity;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vSeed;
  varying float vFogDepth;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 baseColor = vec3(0.025, 0.028, 0.042);
    float isRoof = step(0.85, abs(vNormal.y));

    vec2 grid = vec2(8.0 + floor(vSeed * 6.0), 22.0 + floor(vSeed * 18.0));
    vec2 cell = floor(vUv * grid);
    vec2 local = fract(vUv * grid);

    float windowMask = step(0.18, local.x) * step(local.x, 0.82) * step(0.24, local.y) * step(local.y, 0.78);
    float cellRand = hash(cell + vSeed * 37.0);

    float pulse = 0.88 + 0.12 * sin(uTime * 0.9 + cellRand * 25.0);
    float lit = step(0.62, cellRand) * windowMask * (1.0 - isRoof);

    vec3 windowTint = mix(uPrimary, uSecondary, step(0.82, cellRand));
    vec3 roofStrip = step(0.96, vUv.y) * mix(uPrimary, uSecondary, fract(vSeed * 7.0)) * 1.4;

    vec3 color = baseColor + windowTint * lit * pulse * 1.15 + roofStrip;

    float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
    color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function InstancedBuildings({ palette, count = 180 }: InstancedBuildingsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const { geometry, seeds, uniforms } = useMemo(() => {
    const geom = new THREE.BoxGeometry(1, 1, 1);
    const seedArray = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      seedArray[i] = seededRandom(i + 1);
    }
    geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seedArray, 1));

    const shaderUniforms = {
      uTime: { value: 0 },
      uPrimary: { value: new THREE.Color('#ff2a4b') },
      uSecondary: { value: new THREE.Color('#ff7a1a') },
      uFogColor: { value: new THREE.Color('#09060b') },
      uFogDensity: { value: 0.022 },
    };

    return { geometry: geom, seeds: seedArray, uniforms: shaderUniforms };
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const s1 = seeds[i] ?? 0.5;
      const s2 = seededRandom(i * 3 + 11);
      const s3 = seededRandom(i * 7 + 23);
      const side = i % 2 === 0 ? 1 : -1;

      const x = side * (6.8 + s1 * 34);
      const z = -95 + (i / count) * 125 + (s2 - 0.5) * 4;
      const width = 2.6 + s2 * 4.5;
      const depth = 2.6 + s3 * 4.5;
      const height = 8 + Math.pow(s1, 1.3) * 32;

      dummy.position.set(x, height / 2 - 0.5, z);
      dummy.scale.set(width, height, depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, seeds]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const mat = shaderRef.current;
    if (!mat) return;
    mat.uniforms.uTime!.value = state.clock.elapsedTime;
    mat.uniforms.uPrimary!.value.set(palette.primary);
    mat.uniforms.uSecondary!.value.set(palette.secondary);
    mat.uniforms.uFogColor!.value.set(palette.fog);
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <shaderMaterial
        ref={shaderRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </instancedMesh>
  );
}
