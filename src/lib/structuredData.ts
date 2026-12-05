import type { Profile, ProjectFrontmatter } from '@/content/schemas';
import { resolveSiteOrigin } from './siteConfig';

export function buildPersonJsonLd(profile: Profile) {
  const origin = resolveSiteOrigin(profile);
  const sameAs = profile.contact.links
    .filter((l) => l.url.startsWith('http'))
    .map((l) => l.url);

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: profile.identity.displayName,
    alternateName: profile.identity.alias,
    description: profile.identity.oneLineBio,
    url: origin,
    email: `mailto:${profile.contact.email}`,
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: profile.education.institution,
    },
    knowsLanguage: profile.identity.languages,
    knowsAbout: [
      ...profile.skills.languages,
      ...profile.purpose.targetRoles,
      ...profile.skills.currentlyLearning,
    ],
    sameAs,
  };
}

export function buildProjectCreativeWorkJsonLd(
  project: ProjectFrontmatter,
  profile: Profile,
) {
  const origin = resolveSiteOrigin(profile);
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    alternateName: project.codename,
    description: project.summary,
    url: `${origin}/projects/${project.slug}`,
    dateCreated: project.dates.created,
    dateModified: project.dates.updated,
    keywords: [...project.domains, ...project.stack, ...project.tags].join(', '),
    ...(project.repo ? { sameAs: project.repo } : {}),
    author: {
      '@type': 'Person',
      name: profile.identity.displayName,
      url: origin,
    },
  };
}
