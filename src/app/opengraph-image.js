import { ImageResponse } from 'next/og'

export const alt = 'Ride Wars League — RPG 8-bit para ciclistas MTB'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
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
        position: 'relative',
      }}>
        <div style={{ display: 'flex', color: '#00ff41', fontSize: 96, fontWeight: 900, letterSpacing: '-2px' }}>
          RIDE WARS
        </div>
        <div style={{ display: 'flex', color: '#f0c030', fontSize: 68, fontWeight: 900, marginBottom: 40 }}>
          LEAGUE
        </div>
        <div style={{
          display: 'flex',
          background: '#16213e',
          border: '4px solid #00ff41',
          padding: '14px 44px',
          marginBottom: 40,
        }}>
          <span style={{ color: '#00ff41', fontSize: 26, letterSpacing: '6px' }}>
            RPG 8-BIT PARA CICLISTAS MTB
          </span>
        </div>
        <div style={{ display: 'flex', gap: 48, marginBottom: 40 }}>
          <span style={{ color: '#555', fontSize: 22 }}>⚔ BOSSES SEMANAIS</span>
          <span style={{ color: '#555', fontSize: 22 }}>🏆 XP E NIVEIS</span>
          <span style={{ color: '#555', fontSize: 22 }}>👥 GRUPOS</span>
        </div>
        <div style={{ display: 'flex', color: '#333', fontSize: 20, letterSpacing: '4px' }}>
          ZAPHYX LABS
        </div>
      </div>
    ),
    { ...size }
  )
}
