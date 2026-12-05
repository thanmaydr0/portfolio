import type { Profile } from '@/content/schemas';

export const RESUME_PDF_PUBLIC_PATH = '/Thanmay_DR_Resume.pdf';

export function resolveSiteUrl(profile?: Pick<Profile, 'contact'>): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    profile?.contact.domainName?.trim() ||
    'http://localhost:3000';
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(normalized);
  } catch {
    return new URL('http://localhost:3000');
  }
}

export function resolveSiteOrigin(profile?: Pick<Profile, 'contact'>): string {
  return resolveSiteUrl(profile).origin;
}
