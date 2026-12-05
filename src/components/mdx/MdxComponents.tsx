import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { Callout } from './Callout';
import { ImageCompare } from './ImageCompare';
import { LightboxGallery } from './LightboxGallery';
import { MetricGauge } from './MetricGauge';
import { StackGrid } from './StackGrid';
import { TerminalBlock } from './TerminalBlock';
import { VideoEmbed } from './VideoEmbed';

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function Heading2({ children }: { children?: ReactNode }) {
  const text = typeof children === 'string' ? children : String(children ?? '');
  const id = slugifyHeading(text);
  return (
    <h2
      id={id}
      className="mt-10 mb-3 scroll-mt-24 border-b border-[var(--border-subtle)] pb-2 font-mono text-lg font-bold tracking-wider text-[var(--accent-primary)] uppercase"
    >
      {'// '}
      {children}
    </h2>
  );
}

export const mdxComponents = {
  h2: Heading2,
  p: (props: ComponentPropsWithoutRef<'p'>) => (
    <p className="my-3 text-sm leading-relaxed text-[var(--text-primary)]/90 sm:text-base" {...props} />
  ),
  ul: (props: ComponentPropsWithoutRef<'ul'>) => (
    <ul className="my-3 list-disc space-y-1.5 pl-5 text-sm text-[var(--text-muted)]" {...props} />
  ),
  code: (props: ComponentPropsWithoutRef<'code'>) => (
    <code
      className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-xs text-[var(--accent-primary)]"
      {...props}
    />
  ),
  a: (props: ComponentPropsWithoutRef<'a'>) => (
    <a
      className="link-scan text-[var(--accent-primary)] underline-offset-4 hover:underline"
      target="_blank"
      rel="noreferrer"
      {...props}
    />
  ),
  Callout,
  TerminalBlock,
  StackGrid,
  MetricGauge,
  ImageCompare,
  LightboxGallery,
  VideoEmbed,
  ArchitectureDiagram,
};
