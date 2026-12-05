'use client';

import { useState } from 'react';
import {
  Chip,
  DataReadout,
  Divider,
  Drawer,
  GaugeBar,
  HudPanel,
  Kbd,
  Modal,
  NeonButton,
  SectionHeader,
  Tabs,
  Toggle,
  Tooltip,
} from '@/components/ui';
import {
  ChromaticImage,
  GlitchText,
  GridFloor,
  RainCanvas,
  ScrambleText,
  Typewriter,
} from '@/components/fx';
import { THEMES } from '@/features/theme/themes';
import { useThemeStore } from '@/features/theme/ThemeProvider';
import { useFxTier } from '@/features/perf/useFxTier';

export function KitchenSinkClient() {
  const { theme, setTheme } = useThemeStore();
  const { effectiveTier, setTier } = useFxTier();
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toggleOn, setToggleOn] = useState(true);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6">
      <SectionHeader
        index="DEV"
        codename="KITCHEN_SINK"
        subtitle="Design System & Primitive Matrix"
        description="Dev-only route verifying every UI primitive and FX component across all 4 WCAG-AA themes."
      />

      {/* Theme & FX switcher */}
      <HudPanel title="THEME_MATRIX // CONTROLS" telemetry={`ACTIVE: ${theme}`}>
        <div className="flex flex-wrap items-center gap-2">
          {THEMES.map((t) => (
            <NeonButton
              key={t.id}
              size="sm"
              variant={theme === t.id ? 'primary' : 'ghost'}
              onClick={() => setTheme(t.id)}
            >
              {t.id}
            </NeonButton>
          ))}
        </div>
        <Divider label="FX TIER" />
        <div className="flex flex-wrap items-center gap-2">
          {(['ULTRA', 'HIGH', 'LOW', 'OFF'] as const).map((t) => (
            <NeonButton
              key={t}
              size="sm"
              variant={effectiveTier === t ? 'primary' : 'ghost'}
              onClick={() => setTier(t)}
            >
              {t}
            </NeonButton>
          ))}
        </div>
      </HudPanel>

      {/* Buttons, Chips, Readouts, Gauges */}
      <div className="grid gap-6 lg:grid-cols-2">
        <HudPanel title="UI // ACTIONS_&_CHIPS" telemetry="INTERACTIVE">
          <div className="flex flex-wrap gap-3">
            <NeonButton magnetic>Primary Magnetic</NeonButton>
            <NeonButton variant="ghost">Ghost Action</NeonButton>
            <NeonButton variant="danger">Danger Purge</NeonButton>
          </div>
          <Divider label="CHIPS & KBD" />
          <div className="flex flex-wrap items-center gap-2">
            <Chip tone="accent">AKIRA // CRIMSON</Chip>
            <Chip tone="secondary">SECONDARY</Chip>
            <Chip tone="info">TELEMETRY</Chip>
            <Chip>DEFAULT</Chip>
            <Tooltip content="Opens quick command palette">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-muted)]">
                Shortcut: <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>
              </span>
            </Tooltip>
          </div>
          <Divider label="OVERLAYS & SWITCH" />
          <div className="flex flex-wrap items-center gap-4">
            <NeonButton size="sm" variant="ghost" onClick={() => setModalOpen(true)}>
              Open Modal
            </NeonButton>
            <NeonButton size="sm" variant="ghost" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </NeonButton>
            <Toggle checked={toggleOn} onChange={setToggleOn} label="Telemetry Link" />
          </div>
        </HudPanel>

        <HudPanel title="UI // TELEMETRY_&_GAUGES" telemetry="LIVE">
          <div className="grid gap-3 sm:grid-cols-2">
            <DataReadout label="Core Status" value="ONLINE // 60FPS" accent />
            <DataReadout label="Theme Token" value={theme} />
          </div>
          <div className="mt-5 space-y-3">
            <GaugeBar label="Frontend Stack" value={90} statusText="Strong" />
            <GaugeBar label="Backend & Cloud" value={88} statusText="Strong" />
            <GaugeBar label="AI / ML" value={68} statusText="Comfortable" />
          </div>
        </HudPanel>
      </div>

      {/* Tabs */}
      <HudPanel title="UI // TABS_MODULE" telemetry="KEYBOARD_READY">
        <Tabs
          items={[
            {
              id: 'overview',
              label: '01 // Overview',
              content: (
                <p className="text-sm text-[var(--text-muted)]">
                  Chamfered HUD containers with CSS variable tokens adapt instantly across all 4
                  themes.
                </p>
              ),
            },
            {
              id: 'fx',
              label: '02 // FX Pipeline',
              content: (
                <p className="text-sm text-[var(--text-muted)]">
                  GlitchText, ScrambleText, RainCanvas, and overlays respect prefers-reduced-motion
                  and the active FX tier.
                </p>
              ),
            },
          ]}
        />
      </HudPanel>

      {/* FX Showcase */}
      <HudPanel title="FX // MOTION_&_CANVAS" telemetry={`TIER: ${effectiveTier}`}>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="text-2xl font-bold">
              <GlitchText>HOVER_GLITCH_TARGET</GlitchText>
            </div>
            <div className="font-mono text-sm text-[var(--accent-primary)]">
              <ScrambleText text="DECODING_NEURAL_SIGNATURE // 0xAF42" />
            </div>
            <div className="font-mono text-xs text-[var(--text-muted)]">
              <Typewriter text="SYS//BOOT: All visual primitives verified." />
            </div>
            <ChromaticImage className="p-6">
              <div className="flex h-24 items-center justify-center font-mono text-xs tracking-widest text-[var(--text-muted)] uppercase">
                ChromaticImage Wrapper (Hover Me)
              </div>
            </ChromaticImage>
          </div>

          <div className="relative h-56 overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)]">
            <RainCanvas />
            <div className="pointer-events-none absolute inset-x-0 bottom-0">
              <GridFloor className="h-28" />
            </div>
            <span className="absolute top-3 left-3 font-mono text-[10px] text-[var(--text-muted)] uppercase">
              RainCanvas + GridFloor
            </span>
          </div>
        </div>
      </HudPanel>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="SYS//MODAL_TEST"
        telemetry="ESC_TO_CLOSE"
      >
        <p className="text-sm text-[var(--text-muted)]">
          Accessible modal dialog with Escape key handling and backdrop dismissal.
        </p>
      </Modal>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="SYS//DRAWER_TEST"
      >
        <p className="text-sm text-[var(--text-muted)]">
          Side drawer primitive for filters, terminal logs, or mobile inspection.
        </p>
      </Drawer>
    </div>
  );
}
