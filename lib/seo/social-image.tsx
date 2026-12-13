import { ImageResponse } from 'next/og'

export const size = {
  width: 1200,
  height: 630,
}

export const contentType = 'image/png'

/**
 * Shared social card. Kept dependency-free (no remote fonts or images) so the
 * image can be generated at build time without network access.
 */
export function createSocialImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#08101d',
          color: '#ffffff',
          padding: '64px 72px',
          position: 'relative',
          overflow: 'hidden',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -180,
            left: -120,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: 'rgba(20, 184, 166, 0.28)',
            filter: 'blur(120px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -220,
            right: -140,
            width: 560,
            height: 560,
            borderRadius: 9999,
            background: 'rgba(251, 191, 36, 0.18)',
            filter: 'blur(120px)',
          }}
        />

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 64,
                height: 64,
                borderRadius: 18,
                background: '#0f2b3a',
                border: '1px solid rgba(110, 231, 208, 0.35)',
                color: '#6ee7d0',
                fontSize: 34,
                fontWeight: 700,
              }}
            >
              CM
            </div>
            <div style={{ display: 'flex', fontSize: 34, fontWeight: 700 }}>
              Cable
              <span style={{ color: '#6ee7d0' }}>Mover</span>
            </div>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 20,
              letterSpacing: 3,
              textTransform: 'uppercase',
              color: '#a7b3c4',
            }}
          >
            Internet · TV · Phone · Security
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 76,
              lineHeight: 1.05,
              fontWeight: 700,
              letterSpacing: -2,
              maxWidth: 980,
            }}
          >
            <span>Every connection at</span>
            <span>
              your new address.{' '}
              <span style={{ color: '#6ee7d0' }}>Sorted.</span>
            </span>
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 26,
              lineHeight: 1.4,
              color: '#cbd3df',
              maxWidth: 860,
            }}
          >
            Compare internet, TV, home phone and home security by ZIP code —
            including the price after the promo.
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            paddingTop: 26,
          }}
        >
          <div style={{ display: 'flex', gap: 12 }}>
            {['Fiber', 'Cable', '5G home', 'Satellite'].map((label) => (
              <div
                key={label}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '10px 20px',
                  borderRadius: 9999,
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  background: 'rgba(255, 255, 255, 0.06)',
                  fontSize: 20,
                  color: '#e8ecf2',
                }}
              >
                {label}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', fontSize: 24, color: '#6ee7d0' }}>
            cablemover.net
          </div>
        </div>
      </div>
    ),
    size,
  )
}
