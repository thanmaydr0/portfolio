import type { MetadataRoute } from 'next';
import { loadProfile, loadProjects } from '@/content/loaders';
import { resolveSiteOrigin } from '@/lib/siteConfig';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const profile = loadProfile();
  const baseUrl = resolveSiteOrigin(profile);
  const projects = loadProjects();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/projects`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/resume`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/terminal`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${baseUrl}/credits`, lastModified: now, changeFrequency: 'yearly', priority: 0.4 },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects.map(({ frontmatter }) => ({
    url: `${baseUrl}/projects/${frontmatter.slug}`,
    lastModified: new Date(frontmatter.dates.updated),
    changeFrequency: 'monthly',
    priority: frontmatter.tier === 'FLAGSHIP' ? 0.85 : 0.7,
  }));

  return [...staticRoutes, ...projectRoutes];
}
