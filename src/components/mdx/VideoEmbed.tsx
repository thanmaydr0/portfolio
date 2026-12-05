'use client';

import { Play } from 'lucide-react';
import { useState } from 'react';
import { NeonButton } from '@/components/ui';

export interface VideoEmbedProps {
  src: string;
  title: string;
}

export function VideoEmbed({ src, title }: VideoEmbedProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="chamfer-md my-6 overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-void)]">
      {!loaded ? (
        <div className="flex aspect-video flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="font-mono text-xs tracking-wider text-[var(--text-muted)] uppercase">
            STREAM_READY // {title}
          </p>
          <NeonButton size="sm" onClick={() => setLoaded(true)}>
            <Play className="h-3.5 w-3.5" />
            Load Demo Video
          </NeonButton>
        </div>
      ) : (
        <iframe
          src={src}
          title={title}
          loading="lazy"
          allowFullScreen
          className="aspect-video w-full border-0"
        />
      )}
    </div>
  );
}
