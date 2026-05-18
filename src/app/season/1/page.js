'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import Avatar from '@/components/Avatar'

const FIM_SEASON = new Date('2026-06-30')
const META_XP    = 30000
const medalhas   = ['🥇', '🥈', '🥉']

export default function Season1() {
  const [ranking, setRanking]       = useState([])
  const [meuId, setMeuId]           = useState(null)
  const [carregando, setCarregando] = useState(true)
  const supabase = createClient()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    setMeuId(user?.id || null)

    const { data } = await supabase
      .from('profiles')
      .select('id, nickname, xp, avatar_id, streak_days')
      .order('xp', { ascending: false })
      .limit(10)

    setRanking(data || [])
    setCarregando(false)
  }

  const encerrada   = new Date() > FIM_SEASON
  const diasRestantes = Math.max(0, Math.ceil((FIM_SEASON - new Date()) / 86400000))

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-20 p-3">
    <div className="max-w-sm mx-auto">

      <div className="flex items-center gap-3 mb-4">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#f0c030' }}>SEASON 01</h1>
        </div>
      </div>

      {/* Info da season */}
      <div className="pixel-box-purple p-3 mb-4">
        <p style={{ color: '#9b59b6', fontSize: '8px', fontFamily: 'inherit', marginBottom: '6px' }}>
          TOMB SEASON
        </p>
        <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '8px' }}>
          01 JAN 2026 → 30 JUN 2026 · META: {META_XP.toLocaleString()} XP
        </p>
        {encerrada ? (
          <p className="blink" style={{ color: '#f0c030', fontSize: '8px', fontFamily: 'inherit' }}>
            ★ SEASON ENCERRADA ★
          </p>
        ) : (
          <div className="flex items-center justify-between">
            <p style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>
              {diasRestantes} DIAS RESTANTES
            </p>
            <p style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>
              ENCERRA 30/06
            </p>
          </div>
        )}
      </div>

      {/* Ranking */}
      <div className="pixel-box">
        <div className="flex items-center justify-between px-3 pt-2 pb-1">
          <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>
            {encerrada ? '★ CAMPEÕES DA SEASON 01' : '▸ RANKING ATUAL'}
          </span>
          <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>XP</span>
        </div>
        {ranking.map((jogador, i) => {
          const nivel  = calcularNivel(jogador.xp)
          const éVocê  = jogador.id === meuId
          const progresso = Math.min(Math.round((jogador.xp / META_XP) * 100), 100)
          return (
            <div key={jogador.id} className="mission-row" style={éVocê ? { background: '#0f1f0f' } : {}}>
              <span style={{ fontSize: '14px', width: '26px', textAlign: 'center' }}>
                {medalhas[i] || `${i+1}.`}
              </span>
              <Avatar avatarId={jogador.avatar_id || 'corvo'} size={0.5} />
              <div style={{ flex: 1, marginLeft: '4px' }}>
                <p style={{ color: éVocê ? '#00ff41' : '#aaa', fontSize: '7px', fontFamily: 'inherit' }}>
                  {jogador.nickname}{éVocê ? ' ◀' : ''}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px' }}>
                  <div style={{ flex: 1, height: '3px', background: '#111' }}>
                    <div style={{ width: `${progresso}%`, height: '100%', background: i < 3 ? '#f0c030' : '#333' }} />
                  </div>
                  <span style={{ color: '#333', fontSize: '5px', fontFamily: 'inherit' }}>{progresso}%</span>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>{jogador.xp}</p>
                <p style={{ color: '#333', fontSize: '5px', fontFamily: 'inherit', marginTop: '2px' }}>
                  LVL {nivel.nivel}
                </p>
              </div>
            </div>
          )
        })}
      </div>

    </div>

    <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: '#16213e', borderTop: '3px solid #00ff41' }}>
      <Link href="/dashboard" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#555' }}>🏠 HOME</span>
      </Link>
      <Link href="/groups" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#555' }}>⚔ GRUPOS</span>
      </Link>
      <Link href="/profile" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#555' }}>👤 PERFIL</span>
      </Link>
    </nav>
    </div>
  )
}
