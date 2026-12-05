import Link from 'next/link';
import { loadProfile } from '@/content/loaders';
import { HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export default function TerminalPage() {
  const profile = loadProfile();

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <SectionHeader
        index=">_"
        codename="ROOT_SHELL"
        subtitle="Interactive Terminal"
        description="Interactive command-line explorer arrives in Phase 8."
      />

      <HudPanel title="SHELL // STANDBY" telemetry={profile.identity.alias}>
        <label htmlFor="terminal-preview-input" className="block font-mono text-xs text-[var(--text-muted)] uppercase">
          Command input preview (native text cursor preserved):
        </label>
        <input
          id="terminal-preview-input"
          type="text"
          readOnly
          value="help --phase-8-pending"
          className="mt-2 w-full border border-[var(--border-subtle)] bg-[var(--bg-void)] px-3 py-2 font-mono text-sm text-[var(--accent-primary)]"
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/">
            <NeonButton size="sm">Return Home</NeonButton>
          </Link>
          <Link href="/credits">
            <NeonButton size="sm" variant="ghost">
              View Credits
            </NeonButton>
          </Link>
        </div>
      </HudPanel>
    </div>
  );
}
