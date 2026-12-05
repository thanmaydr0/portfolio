import Link from 'next/link';
import { loadProfile } from '@/content/loaders';
import { DataReadout, HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export default function ResumePage() {
  const profile = loadProfile();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <SectionHeader
        index="07"
        codename="DOSSIER"
        subtitle="Resume"
        description="Structured engineering dossier. Full interactive print/PDF view arrives in Phase 9."
      />

      <HudPanel title="IDENTITY // DOSSIER" telemetry={`CLASS_${profile.education.expectedGraduationYear}`}>
        <div className="grid gap-3 sm:grid-cols-2">
          <DataReadout label="Name" value={profile.identity.displayName} accent />
          <DataReadout label="Institution" value={profile.education.institution} />
          <DataReadout label="Program" value={profile.education.degree} />
          <DataReadout label="Status" value={profile.purpose.availabilityBadge} />
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/">
            <NeonButton size="sm">Return Home</NeonButton>
          </Link>
          <Link href="/terminal">
            <NeonButton size="sm" variant="ghost">
              Open Terminal
            </NeonButton>
          </Link>
        </div>
      </HudPanel>
    </div>
  );
}
