'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import Avatar, { AvatarPicker, getAvatarById } from '@/components/Avatar'

export default function Profile() {
  const [perfil, setPerfil]     = useState(null)
  const [kmTotal, setKmTotal]   = useState(0)
  const [totalRides, setTotalRides] = useState(0)
  const [carregando, setCarregando] = useState(true)

  // Campos editáveis
  const [editando, setEditando]         = useState(false)
  const [apelido, setApelido]           = useState('')
  const [bikeName, setBikeName]         = useState('')
  const [avatarId, setAvatarId]         = useState('corvo')
  const [avatarGenero, setAvatarGenero] = useState('female')
  const [salvando, setSalvando]         = useState(false)
  const [erro, setErro]                 = useState('')
  const [sucesso, setSucesso]           = useState(false)

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const [{ data: p }, { data: rides }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('rides').select('km').eq('user_id', user.id),
    ])

    if (!p) { router.push('/dashboard'); return }

    setPerfil(p)
    setApelido(p.nickname)
    setBikeName(p.bike_name || '')
    setAvatarId(p.avatar_id || 'corvo')
    setAvatarGenero(p.avatar_gender || 'female')

    const km = (rides || []).reduce((a, r) => a + Number(r.km), 0)
    setKmTotal(km)
    setTotalRides((rides || []).length)
    setCarregando(false)
  }

  async function salvarPerfil(e) {
    e.preventDefault()
    setSalvando(true)
    setErro('')
    setSucesso(false)

    if (!apelido.trim()) {
      setErro('Apelido é obrigatório.')
      setSalvando(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase.from('profiles').update({
      nickname:      apelido.trim(),
      bike_name:     bikeName.trim(),
      avatar_id:     avatarId,
      avatar_gender: avatarGenero,
    }).eq('id', user.id)

    if (error) {
      setErro('Apelido já em uso. Escolha outro.')
      setSalvando(false)
      return
    }

    setSucesso(true)
    setSalvando(false)
    setEditando(false)
    await carregar()
  }

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  const nivel = calcularNivel(perfil.xp)

  const BADGES = [
    { id: 'pedal',   icon: '🚴', label: '1º PEDAL',  desbloqueada: kmTotal > 0 },
    { id: 'cent',    icon: '💯', label: '100 KM',     desbloqueada: kmTotal >= 100 },
    { id: 'streak7', icon: '🔥', label: 'STREAK 7',  desbloqueada: perfil.streak_days >= 7 },
    { id: 'amador',  icon: '⭐', label: 'AMADOR',     desbloqueada: nivel.nivel >= 2 },
    { id: 'vet',     icon: '🏆', label: 'VETERANO',   desbloqueada: nivel.nivel >= 3 },
  ]

  return (
    <div className="min-h-screen pb-20 p-3">
    <div className="max-w-sm mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>MEU PERFIL</h1>
        </div>
      </div>

      {/* Avatar + info */}
      <div className="pixel-box p-4 mb-3 flex flex-col items-center gap-3">
        <Avatar avatarId={editando ? avatarId : (perfil.avatar_id || 'corvo')} size={2} />
        <div className="text-center">
          <p className="text-xs" style={{ color: '#00ff41' }}>{perfil.nickname}</p>
          {(() => {
            const av = getAvatarById(editando ? avatarId : (perfil.avatar_id || 'corvo'))
            return (
              <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '4px' }}>
                {av.name} · {av.rarity}
              </p>
            )
          })()}
          {perfil.bike_name && (
            <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginTop: '4px' }}>🚲 {perfil.bike_name}</p>
          )}
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit', marginTop: '4px' }}>
            LVL {nivel.nivel} — {nivel.titulo}
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'KM TOTAL',  valor: kmTotal.toFixed(1),  cor: '#00ff41' },
          { label: 'PEDAIS',    valor: totalRides,           cor: '#00ff41' },
          { label: 'STREAK',    valor: `${perfil.streak_days}🔥`, cor: '#f0c030' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Badges */}
      <div className="pixel-box mb-3">
        <div className="flex items-center justify-between px-3 pt-2 pb-2">
          <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ CONQUISTAS</span>
          <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>
            {BADGES.filter(b => b.desbloqueada).length}/{BADGES.length}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-1 px-3 pb-3">
          {BADGES.map(b => (
            <div key={b.id} className={`badge-slot${b.desbloqueada ? ' unlocked' : ''}`}>
              <span style={{ fontSize: '18px', lineHeight: 1 }}>{b.icon}</span>
              <span style={{ fontSize: '5px', fontFamily: 'inherit', textAlign: 'center', lineHeight: 1.3,
                color: b.desbloqueada ? '#f0c030' : '#333' }}>{b.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feedbacks */}
      {erro && (
        <p className="text-xs mb-3 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
      )}
      {sucesso && (
        <p className="text-xs mb-3 p-2" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>✓ PERFIL SALVO!</p>
      )}

      {/* Editar / Formulário */}
      {!editando ? (
        <button onClick={() => { setEditando(true); setSucesso(false) }} className="pixel-btn pixel-btn-purple text-xs py-3 w-full">
          ✎ EDITAR PERSONAGEM
        </button>
      ) : (
        <form onSubmit={salvarPerfil} className="flex flex-col gap-4">
          <div className="pixel-box-purple p-3">
            <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit', marginBottom: '12px' }}>
              ▸ EDITAR PERSONAGEM
            </p>

            <div className="mb-4">
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>APELIDO</label>
              <input type="text" value={apelido} onChange={e => setApelido(e.target.value)}
                required maxLength={20} className="pixel-input" />
            </div>

            <div className="mb-4">
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>APELIDO DA BIKE</label>
              <input type="text" value={bikeName} onChange={e => setBikeName(e.target.value)}
                maxLength={30} className="pixel-input" placeholder="Trovão Roxo" />
            </div>

            <div className="mb-4">
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>AVATAR</label>
              <AvatarPicker
                value={avatarId}
                onChange={setAvatarId}
                stats={{ kmTotal, streakDays: perfil.streak_days, nivel: nivel.nivel }}
              />
            </div>

            <div className="mb-4">
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>GÊNERO</label>
              <div className="flex gap-3">
                {[{ valor: 'female', label: 'FEMININO' }, { valor: 'male', label: 'MASCULINO' }].map(({ valor, label }) => (
                  <button key={valor} type="button" onClick={() => setAvatarGenero(valor)}
                    style={{ flex: 1, padding: '8px 4px', fontFamily: 'inherit', fontSize: '8px', cursor: 'pointer',
                      background: avatarGenero === valor ? '#9b59b6' : '#16213e', color: '#fff', border: '3px solid #9b59b6' }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setEditando(false)}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-3">
              CANCELAR
            </button>
            <button type="submit" disabled={salvando} className="pixel-btn flex-1 text-xs py-3">
              {salvando ? 'SALVANDO...' : 'SALVAR'}
            </button>
          </div>
        </form>
      )}

    </div>{/* fim max-w-sm */}

      <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: '#16213e', borderTop: '3px solid #00ff41' }}>
        <Link href="/dashboard" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#555' }}>🏠 HOME</span>
        </Link>
        <Link href="/groups" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#555' }}>⚔ GRUPOS</span>
        </Link>
        <Link href="/profile" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#00ff41' }}>👤 PERFIL</span>
        </Link>
      </nav>
    </div>
  )
}
