import { ImageResponse } from 'next/og'

export const size = { width: 192, height: 192 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{
        background: '#0f0f1a',
        width: '100%', height: '100%',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {/* Espada pixel art: cruz com traços grossos */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {/* ponta da lâmina */}
          <div style={{ display: 'flex', width: 24, height: 24, background: '#00ff41' }} />
          {/* lâmina */}
          <div style={{ display: 'flex', width: 24, height: 60, background: '#00ff41' }} />
          {/* guarda (barra horizontal) */}
          <div style={{ display: 'flex', flexDirection: 'row' }}>
            <div style={{ display: 'flex', width: 44, height: 24, background: '#f0c030' }} />
            <div style={{ display: 'flex', width: 24, height: 24, background: '#00ff41' }} />
            <div style={{ display: 'flex', width: 44, height: 24, background: '#f0c030' }} />
          </div>
          {/* cabo */}
          <div style={{ display: 'flex', width: 24, height: 36, background: '#888888' }} />
          {/* pomo */}
          <div style={{ display: 'flex', width: 40, height: 20, background: '#f0c030' }} />
        </div>
      </div>
    ),
    { ...size }
  )
}
