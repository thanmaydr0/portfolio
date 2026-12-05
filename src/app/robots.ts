import type { MetadataRoute } from 'next';
import { loadProfile } from '@/content/loaders';
import { resolveSiteOrigin } from '@/lib/siteConfig';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  const profile = loadProfile();
  const baseUrl = resolveSiteOrigin(profile);

  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
