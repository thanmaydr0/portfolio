import { ImageResponse } from 'next/og';
import { loadGithubStats, loadProfile, loadProjects } from '@/content/loaders';

export const dynamic = 'force-static';
export const alt = 'Thanmay D R // AKIRA//DR Portfolio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  const profile = loadProfile();
  const projects = loadProjects();
  const repoCount = Object.keys(loadGithubStats()).length;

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
            letterSpacing: 3,
            color: '#ff2a4b',
          }}
        >
          <span>{profile.identity.alias} {'//'} NEURAL_PORTFOLIO</span>
          <span style={{ color: '#00e5ff' }}>
            {profile.purpose.availabilityBadge.toUpperCase()}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, color: '#f3f5f8' }}>
            {profile.identity.displayName}
          </div>
          <div style={{ fontSize: 28, color: '#9aa3b2', lineHeight: 1.35 }}>
            {profile.identity.oneLineBio}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
            {profile.purpose.targetRoles.slice(0, 4).map((role) => (
              <span
                key={role}
                style={{
                  border: '1px solid rgba(255, 42, 75, 0.55)',
                  backgroundColor: '#0c0d14',
                  padding: '6px 14px',
                  fontSize: 18,
                  color: '#ff7a1a',
                }}
              >
                {role}
              </span>
            ))}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 20,
            color: '#9aa3b2',
            borderTop: '1px solid rgba(255,255,255,0.16)',
            paddingTop: 20,
          }}
        >
          <span>
            {profile.education.institution} · {profile.education.degree}
          </span>
          <span>
            {repoCount} Repos · {projects.length} Curated Projects
          </span>
        </div>
      </div>
    ),
    size,
  );
}
