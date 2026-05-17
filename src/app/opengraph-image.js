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
      }}>
        <div style={{ color: '#00ff41', fontSize: 96, fontWeight: 900, letterSpacing: '-2px', textShadow: '6px 6px 0 #005500' }}>
          RIDE WARS
        </div>
        <div style={{ color: '#f0c030', fontSize: 68, fontWeight: 900, marginBottom: 40, textShadow: '4px 4px 0 #664400' }}>
          LEAGUE
        </div>
        <div style={{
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
          {['⚔ BOSSES SEMANAIS', '🏆 XP & NÍVEIS', '👥 GRUPOS & DESAFIOS'].map(f => (
            <span key={f} style={{ color: '#555', fontSize: 22 }}>{f}</span>
          ))}
        </div>
        <div style={{ color: '#333', fontSize: 20, letterSpacing: '4px' }}>
          ⚔ ZAPHYX LABS ⚔
        </div>
      </div>
    ),
    { ...size }
  )
}
