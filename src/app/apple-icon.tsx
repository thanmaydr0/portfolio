import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#05060a',
          border: '6px solid #ff2a4b',
          position: 'relative',
          fontFamily: 'monospace',
        }}
      >
        <div
          style={{
            display: 'flex',
            position: 'relative',
            fontSize: 92,
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          <span style={{ position: 'absolute', left: -4, color: '#00e5ff' }}>T</span>
          <span style={{ position: 'absolute', left: 4, color: '#ff2a4b' }}>T</span>
          <span style={{ position: 'relative', color: '#f3f5f8' }}>T</span>
        </div>
        <div
          style={{
            marginTop: 8,
            fontSize: 18,
            letterSpacing: 3,
            color: '#ff2a4b',
            fontWeight: 700,
          }}
        >
          AKIRA//DR
        </div>
      </div>
    ),
    size,
  );
}
