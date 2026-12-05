import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { NeonButton, SectionHeader } from '@/components/ui';
import { MissionDatabase } from '@/features/projects/MissionDatabase';
import type { ProjectListItem } from '@/features/projects/filterProjects';

interface MissionDatabaseSectionProps {
  items: ProjectListItem[];
}

export function MissionDatabaseSection({ items }: MissionDatabaseSectionProps) {
  return (
    <section id="projects" className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          index="03"
          codename="MISSION_DATABASE"
          subtitle="Projects"
          description="Curated flagship builds, secondary prototypes, and archived experiments — filterable by stack, semester, and domain."
          className="mb-0"
        />
        <Link href="/projects">
          <NeonButton size="sm" variant="ghost">
            Full Mission Index ({items.length})
            <ArrowUpRight className="h-3.5 w-3.5" />
          </NeonButton>
        </Link>
      </div>

      <MissionDatabase items={items} enablePinnedHorizontal syncWithStore />
    </section>
  );
}
