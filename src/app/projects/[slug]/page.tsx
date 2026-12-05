import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import {
  loadAdjacentProjects,
  loadProfile,
  loadProjects,
  loadProjectBySlug,
  loadRelatedProjects,
  REQUIRED_PROJECT_SECTIONS,
} from '@/content/loaders';
import { Chip, HudPanel, SectionHeader } from '@/components/ui';
import {
  ArchitectureDiagram,
  LightboxGallery,
  mdxComponents,
  slugifyHeading,
  StackGrid,
} from '@/components/mdx';
import { DossierHeader } from '@/features/projects/DossierHeader';
import { DossierHudSidebar } from '@/features/projects/DossierHudSidebar';
import { buildProjectCreativeWorkJsonLd } from '@/lib/structuredData';

export function generateStaticParams() {
  return loadProjects().map((p) => ({ slug: p.frontmatter.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = loadProjectBySlug(slug);
  const profile = loadProfile();
  if (!loaded) {
    return { title: `Mission Not Found // ${profile.identity.alias}` };
  }
  const { frontmatter: p } = loaded;
  return {
    title: `${p.title} // ${profile.identity.alias}`,
    description: p.tagline,
    openGraph: {
      title: `${p.title} — ${p.codename}`,
      description: p.summary,
      type: 'article',
    },
  };
}

export default async function ProjectDossierPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = loadProjectBySlug(slug);
  if (!loaded) {
    notFound();
  }

  const { frontmatter: project, body, stats } = loaded;
  const profile = loadProfile();
  const { prev, next } = loadAdjacentProjects(slug);
  const related = loadRelatedProjects(project, 3);
  const jsonLd = buildProjectCreativeWorkJsonLd(project, profile);

  const headings = REQUIRED_PROJECT_SECTIONS.map((label) => ({
    id: slugifyHeading(label),
    label,
  }));

  return (
    <article className="pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DossierHeader project={project} stats={stats} />

      <div className="mx-auto mt-10 grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        <div className="order-2 lg:order-1">
          <DossierHudSidebar headings={headings} />
        </div>

        <div className="order-1 min-w-0 space-y-8 lg:order-2">
          <HudPanel title="MISSION // HIGHLIGHTS" telemetry={project.tier}>
            <ul className="space-y-2 text-sm text-[var(--text-primary)]/90">
              {project.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5">
                  <span className="mt-1 font-mono text-xs text-[var(--accent-primary)]">&gt;</span>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </HudPanel>

          <ArchitectureDiagram
            title={project.title}
            stack={project.stack}
            domains={project.domains}
          />

          <div className="chamfer-md border border-[var(--border-subtle)] bg-[var(--bg-panel)]/85 p-5 sm:p-8">
            <MDXRemote source={body} components={mdxComponents} />
          </div>

          {project.gallery.length > 0 && <LightboxGallery items={project.gallery} />}

          <StackGrid stack={project.stack} domains={project.domains} tags={project.tags} />

          {/* Prev / Next Mission Navigation */}
          <nav
            aria-label="Adjacent missions"
            className="grid gap-4 border-t border-[var(--border-subtle)] pt-8 sm:grid-cols-2"
          >
            {prev ? (
              <Link
                href={`/projects/${prev.slug}`}
                className="chamfer-sm group flex items-center gap-3 border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 transition-colors hover:border-[var(--accent-primary)]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                    PREVIOUS MISSION
                  </div>
                  <div className="truncate font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {prev.title}
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {next && (
              <Link
                href={`/projects/${next.slug}`}
                className="chamfer-sm group flex items-center justify-end gap-3 border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 text-right transition-colors hover:border-[var(--accent-primary)]"
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] text-[var(--text-muted)] uppercase">
                    NEXT MISSION
                  </div>
                  <div className="truncate font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {next.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
              </Link>
            )}
          </nav>

          {/* Related Missions */}
          {related.length > 0 && (
            <section aria-label="Related missions" className="space-y-4 pt-6">
              <SectionHeader
                index="REL"
                codename="LINKED_MISSIONS"
                subtitle="Related Projects"
                className="mb-4"
              />
              <div className="grid gap-4 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/projects/${rel.slug}`}
                    className="chamfer-sm group flex flex-col justify-between gap-3 border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 transition-colors hover:border-[var(--accent-primary)]"
                  >
                    <div className="space-y-1.5">
                      <span className="font-mono text-[10px] text-[var(--accent-primary)] uppercase">
                        {rel.codename}
                      </span>
                      <h3 className="font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                        {rel.title}
                      </h3>
                      <p className="line-clamp-2 text-xs text-[var(--text-muted)]">
                        {rel.tagline}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {rel.stack.slice(0, 2).map((s) => (
                        <Chip key={s}>{s}</Chip>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </article>
  );
}
