'use client';

import type { Profile } from '@/content/schemas';
import { DataReadout } from '@/components/ui';
import { usePerformanceTier } from '@/features/perf/useFxTier';

interface HeroTelemetryStripProps {
  profile: Profile;
  projectCount: number;
}

export function HeroTelemetryStrip({ profile, projectCount }: HeroTelemetryStripProps) {
  const { effectiveTier, fps } = usePerformanceTier();

  return (
    <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
      <DataReadout label="Institution" value={profile.education.institution} />
      <DataReadout
        label="Academic Node"
        value={`SEM_0${profile.education.currentSemester} · CLASS ${profile.education.expectedGraduationYear}`}
      />
      <DataReadout
        label="Mission Index"
        value={`${String(projectCount).padStart(2, '0')} PROJECTS // ${profile.purpose.workPreference}`}
      />
      <DataReadout
        label="Render Engine"
        value={
          process.env.NODE_ENV === 'development'
            ? `TIER:${effectiveTier} · ${fps} FPS`
            : `TIER:${effectiveTier} // ONLINE`
        }
        accent
      />
    </div>
  );
}
