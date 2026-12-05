/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';

export interface ImageCompareProps {
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export function ImageCompare({
  beforeSrc,
  afterSrc,
  beforeAlt,
  afterAlt,
  beforeLabel = 'BEFORE',
  afterLabel = 'AFTER',
}: ImageCompareProps) {
  const [split, setSplit] = useState(50);

  return (
    <div className="chamfer-md my-6 space-y-2 border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3">
      <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-void)]">
        <img src={afterSrc} alt={afterAlt} className="h-full w-full object-cover" />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <img src={beforeSrc} alt={beforeAlt} className="h-full w-full object-cover" />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-[var(--accent-primary)]"
          style={{ left: `${split}%` }}
        />
        <span className="absolute top-2 left-2 bg-[var(--bg-void)]/85 px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)] uppercase">
          {beforeLabel}
        </span>
        <span className="absolute top-2 right-2 bg-[var(--bg-void)]/85 px-2 py-0.5 font-mono text-[10px] text-[var(--accent-primary)] uppercase">
          {afterLabel}
        </span>
      </div>
      <label className="flex items-center gap-3 font-mono text-[11px] text-[var(--text-muted)] uppercase">
        <span>Split: {split}%</span>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Compare before and after images"
          className="flex-1 accent-[var(--accent-primary)]"
        />
      </label>
    </div>
  );
}
