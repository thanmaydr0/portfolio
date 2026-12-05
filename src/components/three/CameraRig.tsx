'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { CityPalette } from './themeColors';

interface CameraRigProps {
  heroSectionId: string;
  palette: CityPalette;
}

export function CameraRig({ heroSectionId, palette }: CameraRigProps) {
  const lightRef = useRef<THREE.PointLight>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = document.getElementById(heroSectionId);
    if (!el) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, el);

    return () => ctx.revert();
  }, [heroSectionId]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const scroll = scrollProgressRef.current;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const cam = state.camera;

    // Slow idle dolly + pointer parallax + ScrollTrigger forward city fly-through
    const targetX = px * 1.65 + Math.sin(t * 0.22) * 0.45;
    const targetY = 3.2 + py * 0.8 + scroll * 2.4;
    const targetZ = 24 - Math.sin(t * 0.14) * 1.4 - scroll * 38;

    const lerpRate = Math.min(1, delta * 4.5);
    cam.position.x += (targetX - cam.position.x) * lerpRate;
    cam.position.y += (targetY - cam.position.y) * lerpRate;
    cam.position.z += (targetZ - cam.position.z) * lerpRate;

    cam.lookAt(px * 2.2, 3.6 + scroll * 3.8 + py * 0.5, targetZ - 26);

    if (lightRef.current) {
      lightRef.current.position.set(px * 6.5, 3.4 + py * 2.0, cam.position.z - 8);
    }
  });

  return (
    <pointLight
      ref={lightRef}
      color={palette.primary}
      intensity={18}
      distance={34}
      decay={1.6}
    />
  );
}
