import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{
        background: '#0f0f1a',
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', width: 22, height: 22, background: '#00ff41' }} />
          <div style={{ display: 'flex', width: 22, height: 56, background: '#00ff41' }} />
          <div style={{ display: 'flex', flexDirection: 'row' }}>
            <div style={{ display: 'flex', width: 40, height: 22, background: '#f0c030' }} />
            <div style={{ display: 'flex', width: 22, height: 22, background: '#00ff41' }} />
            <div style={{ display: 'flex', width: 40, height: 22, background: '#f0c030' }} />
          </div>
          <div style={{ display: 'flex', width: 22, height: 34, background: '#888888' }} />
          <div style={{ display: 'flex', width: 38, height: 18, background: '#f0c030' }} />
        </div>
      </div>
    ),
    { ...size }
  )
}
