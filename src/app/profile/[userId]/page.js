'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import { calcularBadges } from '@/lib/badges'
import Avatar, { getAvatarById } from '@/components/Avatar'

export default function PerfilPublico() {
  const { userId }          = useParams()
  const [alvo, setAlvo]     = useState(null)
  const [kmTotal, setKmTotal] = useState(null)
  const [totalRides, setTotalRides] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [naoEncontrado, setNaoEncontrado] = useState(false)

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [userId])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    // Redireciona para o próprio perfil se for o mesmo usuário
    if (user.id === userId) { router.replace('/profile'); return }

    const [{ data: p }, { data: rides }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('rides').select('km').eq('user_id', userId),
    ])

    if (!p) { setNaoEncontrado(true); setCarregando(false); return }

    setAlvo(p)
    if (rides) {
      setKmTotal(rides.reduce((s, r) => s + Number(r.km), 0))
      setTotalRides(rides.length)
    }
    setCarregando(false)
  }

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  if (naoEncontrado) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
        <p className="text-xs" style={{ color: '#e74c3c' }}>JOGADOR NÃO ENCONTRADO</p>
        <Link href="/dashboard" className="pixel-btn text-xs py-3 px-6" style={{ display: 'block' }}>
          ← VOLTAR
        </Link>
      </div>
    )
  }

  const nivel  = calcularNivel(alvo.xp)
  const badges = calcularBadges({
    kmTotal:    kmTotal ?? 0,
    streakDias: alvo.streak_days,
    nivel:      nivel.nivel,
  })
  const badgesDesbloqueadas = badges.filter(b => b.desbloqueada)
  const av = getAvatarById(alvo.avatar_id || 'corvo')

  return (
    <div className="min-h-screen pb-24 p-3">
    <div className="max-w-sm mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => router.back()}
          className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</button>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>PERFIL DO JOGADOR</h1>
        </div>
      </div>

      {/* Avatar + info */}
      <div className="pixel-box p-4 mb-3 flex flex-col items-center gap-3">
        <Avatar avatarId={alvo.avatar_id || 'corvo'} size={2} />
        <div className="text-center">
          <p className="text-xs" style={{ color: '#00ff41' }}>{alvo.nickname}</p>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '4px' }}>
            {av.name} · {av.rarity}
          </p>
          {alvo.bike_name && (
            <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginTop: '4px' }}>
              🚲 {alvo.bike_name}
            </p>
          )}
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit', marginTop: '4px' }}>
            LVL {nivel.nivel} — {nivel.titulo}
          </p>
        </div>

        {/* Mini XP bar */}
        <div style={{ width: '100%' }}>
          <div className="xp-bar-container" style={{ height: '12px', borderColor: '#f0c030' }}>
            <div className="xp-bar-fill" style={{ width: `${nivel.progresso}%` }} />
          </div>
          <p style={{ color: '#555', fontSize: '5px', fontFamily: 'inherit', marginTop: '3px', textAlign: 'center' }}>
            {alvo.xp} XP
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'KM TOTAL', valor: kmTotal !== null ? kmTotal.toFixed(1) : '—', cor: '#00ff41' },
          { label: 'PEDAIS',   valor: totalRides,                                  cor: '#00ff41' },
          { label: 'STREAK',   valor: `${alvo.streak_days}🔥`,                    cor: '#f0c030' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Badges desbloqueadas */}
      {badgesDesbloqueadas.length > 0 && (
        <div className="pixel-box mb-3">
          <div className="flex items-center justify-between px-3 pt-2 pb-2">
            <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ CONQUISTAS</span>
            <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
              {badgesDesbloqueadas.length}/{badges.length}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-1 px-3 pb-3">
            {badges.map(b => (
              <div key={b.id} className={`badge-slot${b.desbloqueada ? ' unlocked' : ''}`}>
                <span style={{ fontSize: '18px', lineHeight: 1 }}>{b.icon}</span>
                <span style={{ fontSize: '5px', fontFamily: 'inherit', textAlign: 'center', lineHeight: 1.3,
                  color: b.desbloqueada ? '#f0c030' : '#222' }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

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
