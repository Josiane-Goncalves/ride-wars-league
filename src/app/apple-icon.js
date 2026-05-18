import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{
        background: '#1a1a2e',
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          width: 148, height: 148,
          border: '10px solid #00ff41',
        }}>
          <div style={{
            display: 'flex', color: '#00ff41', fontSize: 58,
            fontFamily: 'monospace', fontWeight: 900, lineHeight: 1,
          }}>RWL</div>
          <div style={{ display: 'flex', width: 90, height: 5, background: '#f0c030', marginTop: 9 }} />
          <div style={{
            display: 'flex', color: '#f0c030', fontSize: 14,
            fontFamily: 'monospace', letterSpacing: '2px', marginTop: 8,
          }}>LEAGUE</div>
        </div>
      </div>
    ),
    { ...size }
  )
}
