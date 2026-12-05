'use client';

import Link from 'next/link';
import { RadioTower, Search, Terminal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GlitchText } from '@/components/fx';
import { HudPanel, NeonButton, SectionHeader } from '@/components/ui';
import { usePaletteStore } from '@/features/palette/paletteStore';
import { useTerminalStore } from '@/features/terminal/terminalStore';
import { useEasterEggStore } from './easterEggStore';

export function NotFoundSignalLost() {
  const unlockEgg = useEasterEggStore((s) => s.unlockEgg);
  const setTerminalOpen = useTerminalStore((s) => s.setOpen);
  const setPaletteOpen = usePaletteStore((s) => s.setOpen);
  const [probeLines, setProbeLines] = useState<string[]>([]);

  useEffect(() => {
    unlockEgg('404');
  }, [unlockEgg]);

  const runProbe = () => {
    setProbeLines([
      'PING 127.0.0.1 // SECTOR_NOT_ALLOCATED (ERR_404)',
      'SUGGESTED COMMANDS: "ls /projects", "open soundask", "cd /semesters/5thsem"',
      'ALTERNATIVE ROUTES: / | /projects | /terminal | /resume',
    ]);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeader
        index="404"
        codename="SIGNAL_LOST"
        subtitle="Route Not Found"
        description="The requested memory address does not exist on this neural node."
        className="mb-0"
      />

      <div className="space-y-4">
        <p className="font-mono text-4xl font-bold tracking-widest text-[var(--accent-primary)] sm:text-5xl">
          <GlitchText>SIGNAL LOST</GlitchText>
        </p>

        <HudPanel title="RECOVERY // DIAGNOSTIC_NODE" telemetry="ERR_404 · EGG_FOUND">
          <div className="space-y-4">
            <p className="font-mono text-xs leading-relaxed text-[var(--text-muted)]">
              Try querying the interactive terminal (`help`, `ls /projects`, `projects --tag react`)
              or press <kbd className="border border-[var(--border-subtle)] px-1">Ctrl+K</kbd> to jump
              directly to any mission dossier.
            </p>

            {probeLines.length > 0 && (
              <pre className="overflow-x-auto border border-[var(--border-accent)]/50 bg-[var(--bg-void)] p-3 font-mono text-xs text-[var(--accent-tertiary)]">
                {probeLines.join('\n')}
              </pre>
            )}

            <div className="flex flex-wrap gap-3">
              <Link href="/">
                <NeonButton size="sm">Reconnect to Home</NeonButton>
              </Link>
              <NeonButton size="sm" variant="ghost" onClick={runProbe}>
                <RadioTower className="h-3.5 w-3.5" aria-hidden="true" />
                Run Signal Probe
              </NeonButton>
              <NeonButton size="sm" variant="ghost" onClick={() => setTerminalOpen(true)}>
                <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                Open Terminal
              </NeonButton>
              <NeonButton size="sm" variant="ghost" onClick={() => setPaletteOpen(true)}>
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                Command Palette
              </NeonButton>
            </div>
          </div>
        </HudPanel>
      </div>
    </div>
  );
}
