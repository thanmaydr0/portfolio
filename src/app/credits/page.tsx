import Link from 'next/link';
import { HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export default function CreditsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-12 sm:px-6">
      <SectionHeader
        index="99"
        codename="SYS_CREDITS"
        subtitle="Credits & Open Source Stack"
        description="Core libraries powering this portfolio."
      />

      <HudPanel title="DEPENDENCIES" telemetry="MIT / OPEN">
        <ul className="space-y-2 font-mono text-xs text-[var(--text-muted)] sm:text-sm">
          <li>Next.js + React + TypeScript + Tailwind CSS</li>
          <li>Framer Motion + GSAP + ScrollTrigger + Lenis</li>
          <li>Three.js + React Three Fiber + Drei + Postprocessing</li>
          <li>Zustand + Zod + Lucide Icons</li>
        </ul>
        <div className="mt-6">
          <Link href="/">
            <NeonButton size="sm">Return Home</NeonButton>
          </Link>
        </div>
      </HudPanel>
    </div>
  );
}
