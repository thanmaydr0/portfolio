import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, Package } from 'lucide-react';
import { loadCreditsFromDocs } from '@/content/parseCredits';
import { Chip, HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export const metadata: Metadata = {
  title: 'Credits & Attributions',
  description:
    'Open-source library licenses and procedural asset credits parsed directly from docs/CREDITS.md.',
};

export default function CreditsPage() {
  const credits = loadCreditsFromDocs();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeader
          index="99"
          codename="SYS_CREDITS"
          subtitle="Credits & Open Source Stack"
          description="Generated dynamically from docs/CREDITS.md — open licenses and procedural visual attributions."
          className="mb-0"
        />
        <Link href="/">
          <NeonButton size="sm" variant="ghost">
            Return Home
          </NeonButton>
        </Link>
      </div>

      {credits.intro.length > 0 && (
        <HudPanel title="ASSETS // PROCEDURAL_STATEMENT" telemetry="VERIFIED">
          <div className="space-y-2 text-sm leading-relaxed text-[var(--text-primary)]/90">
            {credits.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </HudPanel>
      )}

      {credits.sections.map((sec) => (
        <HudPanel
          key={sec.heading}
          title={`MODULE // ${sec.heading.toUpperCase()}`}
          telemetry={`${sec.entries.length} ENTRIES`}
        >
          <ul className="grid gap-3 sm:grid-cols-2">
            {sec.entries.map((entry) => (
              <li
                key={entry.name}
                className="flex flex-col justify-between gap-2 border border-[var(--border-subtle)] bg-[var(--bg-void)]/75 p-3.5 font-mono"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                    <Package className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
                    {entry.name}
                  </span>
                  <Award className="h-3.5 w-3.5 shrink-0 text-[var(--accent-tertiary)]" aria-hidden="true" />
                </div>
                <div>
                  <Chip tone="accent">{entry.license}</Chip>
                </div>
              </li>
            ))}
          </ul>
        </HudPanel>
      ))}
    </div>
  );
}
