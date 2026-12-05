'use client';

import { ExternalLink, FileDown, FileText, Printer } from 'lucide-react';
import { useState } from 'react';
import type {
  AchievementsFile,
  Profile,
  ProjectFrontmatter,
  Semester,
} from '@/content/schemas';
import { HudPanel, NeonButton } from '@/components/ui';
import { RESUME_PDF_PUBLIC_PATH } from '@/lib/siteConfig';
import { ResumeAtsSheet } from './ResumeAtsSheet';

interface ResumeViewerClientProps {
  profile: Profile;
  projects: ProjectFrontmatter[];
  semesters: Semester[];
  achievements: AchievementsFile;
}

export function ResumeViewerClient({
  profile,
  projects,
  semesters,
  achievements,
}: ResumeViewerClientProps) {
  const [viewMode, setViewMode] = useState<'pdf' | 'ats'>('pdf');

  return (
    <div className="space-y-6">
      {/* Screen-only Action Toolbar */}
      <div className="no-print print:hidden">
        <HudPanel title="DOSSIER // CONTROLS" telemetry="STATIC_PDF + ATS_PRINT">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <a href={RESUME_PDF_PUBLIC_PATH} download="Thanmay_DR_Resume.pdf">
                <NeonButton size="sm">
                  <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PDF
                </NeonButton>
              </a>
              <a href={RESUME_PDF_PUBLIC_PATH} target="_blank" rel="noreferrer">
                <NeonButton size="sm" variant="ghost">
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Open PDF Tab
                </NeonButton>
              </a>
              <NeonButton size="sm" variant="ghost" onClick={() => window.print()}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Print ATS Resume
              </NeonButton>
            </div>

            <div
              role="group"
              aria-label="Resume view mode"
              className="inline-flex border border-[var(--border-subtle)] bg-[var(--bg-void)] p-0.5 font-mono text-[11px]"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'pdf'}
                onClick={() => setViewMode('pdf')}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                  viewMode === 'pdf'
                    ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                PDF Viewer
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'ats'}
                onClick={() => setViewMode('ats')}
                className={`inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 uppercase transition-colors ${
                  viewMode === 'ats'
                    ? 'bg-[var(--accent-primary)] font-semibold text-[var(--accent-contrast)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                ATS Print Sheet
              </button>
            </div>
          </div>
        </HudPanel>
      </div>

      {/* Embedded PDF Viewer (hidden when printing so ATS clean layout prints) */}
      {viewMode === 'pdf' && (
        <div className="no-print overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-panel)] print:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-4 py-2 font-mono text-[11px] text-[var(--text-muted)] uppercase">
            <span>EMBEDDED_PDF // THANMAY_DR_RESUME.PDF</span>
            <span className="text-[10px]">
              Preview blank? Use Download PDF or ATS Print Sheet
            </span>
          </div>
          <iframe
            src={`${RESUME_PDF_PUBLIC_PATH}#view=FitH`}
            title="Thanmay D R Resume PDF"
            className="h-[72dvh] w-full border-0 bg-[#11131b]"
          />
        </div>
      )}

      {/* Always mounted for @media print; visible on screen when 'ats' tab is active */}
      <div className={viewMode === 'ats' ? 'block' : 'hidden print:block'}>
        <ResumeAtsSheet
          profile={profile}
          projects={projects}
          semesters={semesters}
          achievements={achievements}
        />
      </div>
    </div>
  );
}
