'use client'

import { AVATARS, isDesbloqueado, getAvatarById, D_COLOR_EXPORT as D_COLOR } from '@/lib/avatar-data'

export { AVATARS, isDesbloqueado, getAvatarById }

const P = 3
const LAYER = { B: 0, A: 1, D: 2, E: 3, S: 4 }

export default function Avatar({ avatarId = 'corvo', size = 1 }) {
  const av       = getAvatarById(avatarId)
  const colorMap = { ...av.colors, D: D_COLOR }
  const sorted   = [...av.pixels].sort((a, b) => (LAYER[a[2]] || 0) - (LAYER[b[2]] || 0))

  return (
    <svg
      width={16 * P * size}
      height={16 * P * size}
      viewBox={`0 0 ${16 * P} ${16 * P}`}
      style={{ imageRendering: 'pixelated', flexShrink: 0 }}
    >
      {sorted.map(([col, row, type], i) => (
        <rect key={i} x={col * P} y={row * P} width={P} height={P} fill={colorMap[type] || '#000'} />
      ))}
    </svg>
  )
}

const RARITY_COLORS = {
  comum:    '#8fa3b1',
  raro:     '#2980b9',
  epico:    '#9b59b6',
  lendario: '#f0c030',
}

const RARITY_UNLOCK = {
  'RARO':     '50km ou streak 3d',
  'ÉPICO':    '200km ou nível 3',
  'LENDÁRIO': 'streak 30d ou nível 6',
}

export function AvatarPicker({ value, onChange, stats = {} }) {
  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {AVATARS.map(av => {
          const desbloqueado = isDesbloqueado(av, stats)
          const selecionado  = value === av.id
          const cor          = selecionado ? '#00ff41' : RARITY_COLORS[av.rarityClass]
          return (
            <button
              key={av.id}
              type="button"
              onClick={() => desbloqueado && onChange(av.id)}
              title={desbloqueado ? av.name : `🔒 ${RARITY_UNLOCK[av.rarity] || ''}`}
              style={{
                background:    '#0f0f0f',
                border:        `3px solid ${cor}`,
                cursor:        desbloqueado ? 'pointer' : 'not-allowed',
                padding:       '6px 4px 4px',
                display:       'flex',
                flexDirection: 'column',
                alignItems:    'center',
                gap:           '3px',
                opacity:       desbloqueado ? 1 : 0.3,
                filter:        desbloqueado ? 'none' : 'grayscale(1)',
                boxShadow:     selecionado ? `0 0 10px ${cor}` : 'none',
              }}
            >
              <Avatar avatarId={av.id} size={1} />
              <span style={{ fontSize: '4px', fontFamily: 'inherit', color: cor, textAlign: 'center', lineHeight: 1.3 }}>
                {av.name}
              </span>
              {!desbloqueado && <span style={{ fontSize: '8px' }}>🔒</span>}
            </button>
          )
        })}
      </div>
      {value && (() => {
        const av = getAvatarById(value)
        return (
          <p style={{ color: RARITY_COLORS[av.rarityClass], fontSize: '6px', fontFamily: 'inherit', marginTop: '8px', textAlign: 'center' }}>
            {av.name} · {av.category} · {av.rarity}
          </p>
        )
      })()}
    </div>
  )
}
