import Link from 'next/link';
import type { Profile } from '@/content/schemas';

export function Footer({ profile }: { profile: Profile }) {
  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-panel)]/70 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 pt-8 pb-16 sm:flex-row sm:items-center sm:px-6 lg:pb-14">
        <div className="space-y-1">
          <p className="font-mono text-xs tracking-wider text-[var(--accent-primary)] uppercase">
            {profile.identity.alias} {'//'} {profile.identity.displayName}
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            {profile.education.institution} — {profile.education.degree}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase">
          {profile.contact.links.map((link) => (
            <a
              key={link.platform}
              href={link.url}
              target={link.platform === 'email' ? undefined : '_blank'}
              rel={link.platform === 'email' ? undefined : 'noreferrer'}
              className="link-scan text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]"
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/credits"
            className="link-scan text-[var(--text-muted)] transition-colors hover:text-[var(--accent-primary)]"
          >
            Credits
          </Link>
        </div>
      </div>
    </footer>
  );
}
