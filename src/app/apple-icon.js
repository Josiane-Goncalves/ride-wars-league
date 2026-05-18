import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{
        background: '#1a1a2e',
        width: '100%', height: '100%',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {/* Pixel art sword — CSS shapes only */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* ponta */}
          <div style={{ width: 13, height: 13, background: '#00ff41' }} />
          {/* lâmina */}
          <div style={{ width: 13, height: 56, background: '#00ff41' }} />
          {/* guarda */}
          <div style={{ width: 54, height: 13, background: '#f0c030' }} />
          {/* cabo */}
          <div style={{ width: 13, height: 28, background: '#aaaaaa' }} />
          {/* pomo */}
          <div style={{ width: 24, height: 13, background: '#f0c030' }} />
        </div>
        {/* RWL */}
        <div style={{
          display: 'flex', color: '#00ff41', fontSize: 30,
          fontFamily: 'monospace', fontWeight: 900,
          letterSpacing: '4px', marginTop: 11,
        }}>RWL</div>
      </div>
    ),
    { ...size }
  )
}
