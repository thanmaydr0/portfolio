'use client';

import { MeshReflectorMaterial } from '@react-three/drei';
import type { FxTier } from '@/features/perf/detectHardwareTier';
import type { CityPalette } from './themeColors';

interface WetGroundProps {
  tier: FxTier;
  palette: CityPalette;
}

export function WetGround({ tier, palette }: WetGroundProps) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, -30]}>
        <planeGeometry args={[120, 180]} />
        {tier === 'ULTRA' ? (
          <MeshReflectorMaterial
            blur={[260, 80]}
            resolution={512}
            mixBlur={0.9}
            mixStrength={38}
            roughness={0.35}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#07080d"
            metalness={0.65}
            mirror={0.65}
          />
        ) : (
          <meshStandardMaterial color="#07080d" roughness={0.22} metalness={0.85} />
        )}
      </mesh>

      {/* Glowing central boulevard lane markings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4.8, -0.48, -30]}>
        <planeGeometry args={[0.08, 150]} />
        <meshBasicMaterial color={palette.primary} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.8, -0.48, -30]}>
        <planeGeometry args={[0.08, 150]} />
        <meshBasicMaterial color={palette.secondary} toneMapped={false} />
      </mesh>
    </group>
  );
}
