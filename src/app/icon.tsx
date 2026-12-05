import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#05060a',
          border: '2px solid #ff2a4b',
          position: 'relative',
          fontFamily: 'monospace',
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 7,
            top: 4,
            fontSize: 18,
            fontWeight: 800,
            color: '#00e5ff',
          }}
        >
          T
        </span>
        <span
          style={{
            position: 'absolute',
            left: 9,
            top: 4,
            fontSize: 18,
            fontWeight: 800,
            color: '#ff2a4b',
          }}
        >
          T
        </span>
        <span
          style={{
            position: 'relative',
            fontSize: 18,
            fontWeight: 800,
            color: '#f3f5f8',
          }}
        >
          T
        </span>
      </div>
    ),
    size,
  );
}
