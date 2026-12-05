import Link from 'next/link';
import { HudPanel, NeonButton, SectionHeader } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <SectionHeader
        index="404"
        codename="SIGNAL_LOST"
        subtitle="Route Not Found"
        description="The requested memory address does not exist on this node."
      />
      <HudPanel title="RECOVERY" telemetry="ERR_404">
        <Link href="/">
          <NeonButton>Reconnect to Home</NeonButton>
        </Link>
      </HudPanel>
    </div>
  );
}
