import type { MetadataRoute } from 'next';
import { loadProfile } from '@/content/loaders';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  const profile = loadProfile();

  return {
    name: `${profile.identity.displayName} // ${profile.identity.alias}`,
    short_name: profile.identity.alias,
    description: profile.identity.oneLineBio,
    start_url: '/',
    display: 'standalone',
    background_color: '#05060a',
    theme_color: '#ff2a4b',
    icons: [
      {
        src: '/icon',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/apple-icon',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  };
}
