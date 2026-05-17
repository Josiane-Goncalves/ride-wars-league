import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{
        background: '#1a1a2e',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'monospace',
        fontWeight: 900,
      }}>
        <div style={{ color: '#00ff41', fontSize: 76, lineHeight: 1 }}>⚔</div>
        <div style={{ color: '#f0c030', fontSize: 28, marginTop: 10, letterSpacing: '3px' }}>RWL</div>
      </div>
    ),
    { ...size }
  )
}
