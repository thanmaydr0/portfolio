import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { loadProjectListItems } from '@/content/loaders';
import { SectionHeader } from '@/components/ui';
import { MissionDatabase } from '@/features/projects/MissionDatabase';

export const metadata: Metadata = {
  title: 'Mission Database // Projects',
  description:
    'Searchable index of 24 flagship, secondary, and archive engineering projects with technical dossiers.',
};

export default function ProjectsPage() {
  const items = loadProjectListItems();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs tracking-widest text-[var(--text-muted)] uppercase transition-colors hover:text-[var(--accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Return Home
        </Link>
      </div>

      <SectionHeader
        index="03"
        codename="MISSION_DATABASE"
        subtitle="All Projects & Dossiers"
        description={`Full index of ${items.length} curated builds across Flagship, Secondary, and Archive tiers.`}
      />

      <MissionDatabase items={items} />
    </div>
  );
}
