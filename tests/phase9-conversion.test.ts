import { describe, expect, it, vi } from 'vitest';
import { loadProfile, loadProjectBySlug } from '@/content/loaders';
import { loadCreditsFromDocs } from '@/content/parseCredits';
import { createAnalyticsProvider } from '@/features/analytics/analyticsProvider';
import { createContactProvider } from '@/features/contact/contactProvider';
import { checkSpamTraps, validateContactFields } from '@/features/contact/contactSchema';
import { buildPersonJsonLd, buildProjectCreativeWorkJsonLd } from '@/lib/structuredData';

describe('Phase 9 conversion, credits, analytics, and SEO helpers', () => {
  it('validates contact fields via Zod and enforces honeypot + time-trap spam checks', () => {
    const bad = validateContactFields({ name: 'A', email: 'invalid', message: 'short' });
    expect(bad.name).toBeDefined();
    expect(bad.email).toBeDefined();
    expect(bad.message).toBeDefined();

    const good = validateContactFields({
      name: 'Recruiter One',
      email: 'recruiter@example.com',
      message: 'We would love to invite you for an internship interview.',
    });
    expect(good).toEqual({});

    expect(checkSpamTraps({ honeypot: 'http://bot.spam', elapsedMs: 5000 }).ok).toBe(false);
    expect(checkSpamTraps({ honeypot: '', elapsedMs: 300 }).ok).toBe(false);
    expect(checkSpamTraps({ honeypot: '', elapsedMs: 2500 }).ok).toBe(true);
  });

  it('dispatches contact messages via mocked Formspree provider and falls back to mailto when unconfigured', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }));
    const formspree = createContactProvider({
      preferredProvider: 'formspree',
      recipientEmail: 'thanmaydambekodi@gmail.com',
      env: {
        NEXT_PUBLIC_CONTACT_PROVIDER: 'formspree',
        NEXT_PUBLIC_FORMSPREE_ENDPOINT: 'https://formspree.io/f/test123',
      },
      fetchImpl: fetchMock as unknown as typeof fetch,
    });

    expect(formspree.kind).toBe('formspree');
    expect(formspree.configured).toBe(true);
    const res = await formspree.send({
      name: 'Jane Recruiter',
      email: 'jane@example.com',
      message: 'Following up on your SoundAsk and WorkFlowOS repos.',
    });
    expect(res.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const fallback = createContactProvider({
      preferredProvider: 'formspree',
      recipientEmail: 'thanmaydambekodi@gmail.com',
      env: {},
    });
    expect(fallback.kind).toBe('mailto');
    const fbRes = await fallback.send({
      name: 'Jane',
      email: 'jane@example.com',
      message: 'Hello from fallback test!',
    });
    expect(fbRes.ok).toBe(true);
    expect(fbRes.mailtoUrl).toContain('mailto:thanmaydambekodi@gmail.com');
  });

  it('keeps analytics disabled by default and builds valid JSON-LD and credits', () => {
    const noop = createAnalyticsProvider({});
    expect(noop.enabled).toBe(false);
    expect(noop.name).toBe('none');

    const plausible = createAnalyticsProvider({
      NEXT_PUBLIC_ANALYTICS_PROVIDER: 'plausible',
      NEXT_PUBLIC_PLAUSIBLE_DOMAIN: 'example.com',
    });
    expect(plausible.enabled).toBe(true);

    const profile = loadProfile();
    const personLd = buildPersonJsonLd(profile);
    expect(personLd['@type']).toBe('Person');
    expect(personLd.name).toBe(profile.identity.displayName);

    const soundask = loadProjectBySlug('soundask');
    expect(soundask).not.toBeNull();
    const workLd = buildProjectCreativeWorkJsonLd(soundask!.frontmatter, profile);
    expect(workLd['@type']).toBe('CreativeWork');
    expect(workLd.name).toBe('SoundAsk');

    const credits = loadCreditsFromDocs();
    expect(credits.sections.some((s) => s.entries.some((e) => e.name.includes('d3-force')))).toBe(
      true,
    );
  });
});
