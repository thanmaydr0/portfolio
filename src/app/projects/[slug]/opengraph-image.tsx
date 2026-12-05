import { ImageResponse } from 'next/og';
import { loadProjectBySlug, loadProjects } from '@/content/loaders';

export const dynamic = 'force-static';
export const alt = 'Project Mission Dossier';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export function generateStaticParams() {
  return loadProjects().map((p) => ({ slug: p.frontmatter.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = loadProjectBySlug(slug);
  const project = loaded?.frontmatter;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#05060a',
          color: '#f3f5f8',
          padding: '56px 64px',
          border: '3px solid #ff2a4b',
          fontFamily: 'monospace',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 22,
            color: '#ff2a4b',
            letterSpacing: 3,
          }}
        >
          <span>{project ? project.codename : 'MISSION // DOSSIER'}</span>
          <span>
            {project ? `${project.tier} // SEM_0${project.semester}` : 'AKIRA//DR'}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 64, fontWeight: 700, color: '#f3f5f8', lineHeight: 1.1 }}>
            {project ? project.title : slug}
          </div>
          <div style={{ fontSize: 26, color: '#9aa3b2', lineHeight: 1.35 }}>
            {project ? project.tagline : 'Cyberpunk Engineering Dossier'}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '1px solid #262938',
            paddingTop: 24,
          }}
        >
          <div style={{ display: 'flex', gap: 12 }}>
            {(project?.stack ?? []).slice(0, 4).map((tech) => (
              <span
                key={tech}
                style={{
                  border: '1px solid #ff2a4b',
                  backgroundColor: '#141622',
                  color: '#f3f5f8',
                  padding: '8px 16px',
                  fontSize: 18,
                }}
              >
                {tech}
              </span>
            ))}
          </div>
          <span style={{ fontSize: 20, color: '#ff7a1a' }}>THANMAY D R // AKIRA//DR</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
