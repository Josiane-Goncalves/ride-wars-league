import { ImageResponse } from 'next/og'

export const size = { width: 192, height: 192 }
export const contentType = 'image/png'

export default function Icon() {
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
          <div style={{ width: 14, height: 14, background: '#00ff41' }} />
          {/* lâmina */}
          <div style={{ width: 14, height: 60, background: '#00ff41' }} />
          {/* guarda */}
          <div style={{ width: 58, height: 14, background: '#f0c030' }} />
          {/* cabo */}
          <div style={{ width: 14, height: 30, background: '#aaaaaa' }} />
          {/* pomo */}
          <div style={{ width: 26, height: 14, background: '#f0c030' }} />
        </div>
        {/* RWL */}
        <div style={{
          display: 'flex', color: '#00ff41', fontSize: 32,
          fontFamily: 'monospace', fontWeight: 900,
          letterSpacing: '4px', marginTop: 12,
        }}>RWL</div>
      </div>
    ),
    { ...size }
  )
}
