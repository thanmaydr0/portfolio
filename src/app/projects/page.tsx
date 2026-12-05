import Link from 'next/link';
import { loadProfile, loadProjects } from '@/content/loaders';
import { HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export default function ProjectsPage() {
  const profile = loadProfile();
  const projects = loadProjects();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6">
      <SectionHeader
        index="03"
        codename="MISSION_DATABASE"
        subtitle="Projects"
        description={`Phase 5 will ingest repositories for @${profile.contact.links[0]?.username ?? 'thanmaydr0'} and C:/3rdsem–5thsem.`}
      />

      <HudPanel title="MISSION_DB // INDEX" telemetry={`${projects.length} ENTRIES`}>
        <p className="font-mono text-sm text-[var(--text-muted)]">
          No projects ingested yet. Phase 5–6 will populate interactive project cards and MDX case
          studies here.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/">
            <NeonButton size="sm">Return Home</NeonButton>
          </Link>
          <Link href="/resume">
            <NeonButton size="sm" variant="ghost">
              View Resume Dossier
            </NeonButton>
          </Link>
        </div>
      </HudPanel>
    </div>
  );
}
