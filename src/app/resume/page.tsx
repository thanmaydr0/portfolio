import type { Metadata } from 'next';
import Link from 'next/link';
import {
  loadAchievements,
  loadProfile,
  loadProjects,
  loadSemesters,
} from '@/content/loaders';
import { NeonButton, SectionHeader } from '@/components/ui';
import { ResumeViewerClient } from '@/features/resume/ResumeViewerClient';

export const metadata: Metadata = {
  title: 'Resume & ATS Dossier',
  description:
    'Interactive PDF resume viewer, direct download, and ATS-printable dossier for Thanmay D R.',
};

export default function ResumePage() {
  const profile = loadProfile();
  const projects = loadProjects().map((p) => p.frontmatter);
  const semesters = loadSemesters();
  const achievements = loadAchievements();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6 print:max-w-none print:p-0">
      <div className="no-print flex flex-wrap items-end justify-between gap-4 print:hidden">
        <SectionHeader
          index="07"
          codename="DOSSIER"
          subtitle="Resume"
          description="Official PDF resume viewer + content-generated single-column ATS printable sheet."
          className="mb-0"
        />
        <div className="flex flex-wrap gap-2">
          <Link href="/terminal">
            <NeonButton size="sm" variant="ghost">
              Open Terminal
            </NeonButton>
          </Link>
          <Link href="/">
            <NeonButton size="sm" variant="ghost">
              Return Home
            </NeonButton>
          </Link>
        </div>
      </div>

      <ResumeViewerClient
        profile={profile}
        projects={projects}
        semesters={semesters}
        achievements={achievements}
      />
    </div>
  );
}
