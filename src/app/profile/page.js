'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import { calcularBadges } from '@/lib/badges'
import Avatar, { AvatarPicker, getAvatarById } from '@/components/Avatar'

export default function Profile() {
  const [perfil, setPerfil]     = useState(null)
  const [kmTotal, setKmTotal]         = useState(0)
  const [totalRides, setTotalRides]   = useState(0)
  const [bossDefeats, setBossDefeats] = useState(0)
  const [kmPorSemana, setKmPorSemana]         = useState([])
  const [elevacaoTotal, setElevacaoTotal]     = useState(0)
  const [melhorSemana, setMelhorSemana]       = useState(0)
  const [pedaisVerificados, setPedaisVerificados] = useState(0)
  const [carregando, setCarregando] = useState(true)

  // Campos editáveis
  const [editando, setEditando]         = useState(false)
  const [apelido, setApelido]           = useState('')
  const [bikeName, setBikeName]         = useState('')
  const [avatarId, setAvatarId]         = useState('corvo')
  const [avatarGenero, setAvatarGenero] = useState('female')
  const [weeklyGoal, setWeeklyGoal]     = useState(50)
  const [salvando, setSalvando]         = useState(false)
  const [erro, setErro]                 = useState('')
  const [sucesso, setSucesso]           = useState(false)
  const [confirmandoDelete, setConfirmandoDelete] = useState(false)
  const [deletandoConta, setDeletandoConta]       = useState(false)

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const [{ data: p }, { data: rides }, { data: defeats }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('rides').select('km, ride_date, elevation_meters, verified').eq('user_id', user.id),
      supabase.from('boss_defeats').select('id').eq('user_id', user.id),
    ])

    if (!p) { router.push('/dashboard'); return }

    setPerfil(p)
    setApelido(p.nickname)
    setBikeName(p.bike_name || '')
    setAvatarId(p.avatar_id || 'corvo')
    setAvatarGenero(p.avatar_gender || 'female')
    setWeeklyGoal(p.weekly_goal || 50)

    const km = (rides || []).reduce((a, r) => a + Number(r.km), 0)
    setKmTotal(km)
    setTotalRides((rides || []).length)
    setBossDefeats((defeats || []).length)

    // Agrupa km por semana (últimas 6)
    const semanas = []
    for (let w = 5; w >= 0; w--) {
      const ini = new Date()
      ini.setDate(ini.getDate() - ini.getDay() - w * 7)
      ini.setHours(0, 0, 0, 0)
      const fim = new Date(ini)
      fim.setDate(fim.getDate() + 6)
      const iniStr = ini.toISOString().split('T')[0]
      const fimStr = fim.toISOString().split('T')[0]
      const kmW = (rides || [])
        .filter(r => r.ride_date >= iniStr && r.ride_date <= fimStr)
        .reduce((a, r) => a + Number(r.km), 0)
      const label = `${ini.getDate()}/${ini.getMonth() + 1}`
      semanas.push({ label, km: kmW })
    }
    setKmPorSemana(semanas)

    // Stats expandidos
    setElevacaoTotal((rides || []).reduce((a, r) => a + Number(r.elevation_meters || 0), 0))
    setPedaisVerificados((rides || []).filter(r => r.verified).length)

    // Melhor semana (últimas 12 semanas)
    let best = 0
    for (let w = 0; w < 12; w++) {
      const ini = new Date()
      ini.setDate(ini.getDate() - ini.getDay() - w * 7)
      ini.setHours(0, 0, 0, 0)
      const fim = new Date(ini); fim.setDate(fim.getDate() + 6)
      const iniStr = ini.toISOString().split('T')[0]
      const fimStr = fim.toISOString().split('T')[0]
      const kmW = (rides || []).filter(r => r.ride_date >= iniStr && r.ride_date <= fimStr)
        .reduce((a, r) => a + Number(r.km), 0)
      if (kmW > best) best = kmW
    }
    setMelhorSemana(best)
    setCarregando(false)
  }

  function compartilharPerfil() {
    const nivel = calcularNivel(perfil.xp)
    const url = `${window.location.origin}/profile/${perfil.id}`
    const texto = `🚴 Confere meu perfil no Ride Wars League!\nLVL ${nivel.nivel} — ${nivel.titulo} · ${kmTotal.toFixed(0)} km\n${url}`
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank')
  }

  async function deletarConta() {
    if (!confirmandoDelete) { setConfirmandoDelete(true); return }
    setDeletandoConta(true)
    const { data: { user } } = await supabase.auth.getUser()
    const uid = user.id

    // Participações em desafios e registros independentes
    await supabase.from('challenge_participants').delete().eq('user_id', uid)
    await Promise.all([
      supabase.from('boss_defeats').delete().eq('user_id', uid),
      supabase.from('mission_completions').delete().eq('user_id', uid),
      supabase.from('taunts').delete().or(`from_user_id.eq.${uid},to_user_id.eq.${uid}`),
    ])
    await Promise.all([
      supabase.from('group_members').delete().eq('user_id', uid),
      supabase.from('rides').delete().eq('user_id', uid),
    ])

    // Grupos criados pelo usuário: limpa dependências antes de deletar
    const { data: grupos } = await supabase.from('groups').select('id').eq('created_by', uid)
    if (grupos?.length) {
      const gids = grupos.map(g => g.id)
      const { data: desafios } = await supabase.from('challenges').select('id').in('group_id', gids)
      if (desafios?.length) {
        const dids = desafios.map(d => d.id)
        await supabase.from('challenge_participants').delete().in('challenge_id', dids)
      }
      await supabase.from('challenges').delete().in('group_id', gids)
      await supabase.from('group_members').delete().in('group_id', gids)
      await supabase.from('groups').delete().in('id', gids)
    }

    // Desafios criados pelo usuário em grupos de terceiros (FK challenges.created_by → profiles)
    const { data: desafiosRestantes } = await supabase.from('challenges').select('id').eq('created_by', uid)
    if (desafiosRestantes?.length) {
      const dids = desafiosRestantes.map(d => d.id)
      await supabase.from('challenge_participants').delete().in('challenge_id', dids)
      await supabase.from('challenges').delete().in('id', dids)
    }

    await supabase.from('profiles').delete().eq('id', uid)
    await supabase.auth.signOut()
    router.push('/')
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
      weekly_goal:   Number(weeklyGoal) || 50,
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

  const nivel  = calcularNivel(perfil.xp)
  const BADGES = calcularBadges({ kmTotal, streakDias: perfil.streak_days, nivel: nivel.nivel })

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

      {/* Stats — 3 linhas de 2 */}
      <div className="grid grid-cols-3 gap-2 mb-1">
        {[
          { label: 'KM TOTAL',  valor: kmTotal.toFixed(1),        cor: '#00ff41' },
          { label: 'PEDAIS',    valor: totalRides,                 cor: '#00ff41' },
          { label: 'STREAK',    valor: `${perfil.streak_days}🔥`,  cor: '#f0c030' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'XP TOTAL',   valor: perfil.xp,    cor: '#f0c030' },
          { label: 'BOSSES',     valor: bossDefeats,  cor: '#e74c3c' },
          { label: 'CONQUISTAS', valor: `${BADGES.filter(b => b.desbloqueada).length}/${BADGES.length}`, cor: '#9b59b6' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'ELEVAÇÃO',  valor: `${(elevacaoTotal / 1000).toFixed(1)}k m`, cor: '#9b59b6' },
          { label: 'MELHOR SEM', valor: `${melhorSemana.toFixed(0)} km`,    cor: '#00ff41' },
          { label: 'STRAVA',     valor: pedaisVerificados,                   cor: '#f0c030' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Link para histórico */}
      <Link href="/rides" className="pixel-btn pixel-btn-purple text-xs py-3 mb-3" style={{ display: 'block' }}>
        📋 VER HISTÓRICO DE PEDAIS
      </Link>

      {/* Gráfico semanal */}
      {kmPorSemana.some(s => s.km > 0) && (() => {
        const maxKm = Math.max(...kmPorSemana.map(s => s.km), 1)
        const W = 40; const H = 48; const GAP = 4
        return (
          <div className="pixel-box mb-3 p-3">
            <p style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit', marginBottom: '10px' }}>
              ▸ KM POR SEMANA
            </p>
            <svg width="100%" viewBox={`0 0 ${kmPorSemana.length * (W + GAP)} ${H + 20}`}
                 style={{ display: 'block' }}>
              {kmPorSemana.map((s, i) => {
                const barH = Math.max(2, Math.round((s.km / maxKm) * H))
                const x = i * (W + GAP)
                const isLast = i === kmPorSemana.length - 1
                return (
                  <g key={i}>
                    <rect x={x} y={H - barH} width={W} height={barH}
                      fill={isLast ? '#00ff41' : '#1a3a1a'} />
                    {s.km > 0 && (
                      <text x={x + W / 2} y={H - barH - 3} textAnchor="middle"
                        fill={isLast ? '#00ff41' : '#555'}
                        style={{ fontSize: '7px', fontFamily: 'inherit' }}>
                        {Math.round(s.km)}
                      </text>
                    )}
                    <text x={x + W / 2} y={H + 14} textAnchor="middle"
                      fill="#333" style={{ fontSize: '6px', fontFamily: 'inherit' }}>
                      {s.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        )
      })()}

      {/* Badges — 4 colunas com categorias */}
      {['KM', 'STREAK', 'NÍVEL'].map(cat => {
        const grupo = BADGES.filter(b => b.cat === cat)
        return (
          <div key={cat} className="pixel-box mb-3">
            <div className="flex items-center justify-between px-3 pt-2 pb-2">
              <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ {cat}</span>
              <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>
                {grupo.filter(b => b.desbloqueada).length}/{grupo.length}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1 px-3 pb-3">
              {grupo.map(b => (
                <div key={b.id} className={`badge-slot${b.desbloqueada ? ' unlocked' : ''}`}
                     title={b.desc}>
                  <span style={{ fontSize: '18px', lineHeight: 1 }}>{b.icon}</span>
                  <span style={{ fontSize: '5px', fontFamily: 'inherit', textAlign: 'center', lineHeight: 1.3,
                    color: b.desbloqueada ? '#f0c030' : '#333' }}>{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        )
      })}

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
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>META SEMANAL (KM)</label>
              <input type="number" value={weeklyGoal} onChange={e => setWeeklyGoal(e.target.value)}
                min="10" max="1000" step="5" className="pixel-input" placeholder="50" />
              <p style={{ color: '#444', fontSize: '6px', fontFamily: 'inherit', marginTop: '4px' }}>
                QUANTOS KM VOCÊ QUER PEDALAR POR SEMANA?
              </p>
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

      {/* Compartilhar perfil */}
      {!editando && (
        <button onClick={compartilharPerfil}
          style={{ display: 'block', width: '100%', background: '#25d366', border: 'none',
            color: '#fff', padding: '12px', fontFamily: 'inherit', fontSize: '8px',
            cursor: 'pointer', marginTop: '8px', boxShadow: '3px 3px 0 #1a9e4a' }}>
          📱 COMPARTILHAR MEU PERFIL
        </button>
      )}

      {/* Deletar conta */}
      {!editando && (
        <div style={{ marginTop: '24px', paddingTop: '16px', borderTop: '1px solid #1a1a1a' }}>
          {!confirmandoDelete ? (
            <button onClick={() => setConfirmandoDelete(true)}
              style={{ background: 'transparent', border: '1px solid #1a1a1a', color: '#333',
                fontSize: '6px', fontFamily: 'inherit', padding: '8px 12px',
                cursor: 'pointer', width: '100%' }}>
              DELETAR CONTA
            </button>
          ) : (
            <div>
              <p style={{ color: '#e74c3c', fontSize: '6px', fontFamily: 'inherit', marginBottom: '10px', lineHeight: '2' }}>
                TODOS OS SEUS DADOS SERÃO REMOVIDOS PERMANENTEMENTE.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setConfirmandoDelete(false)}
                  style={{ flex: 1, background: 'transparent', border: '2px solid #555',
                    color: '#555', fontSize: '7px', fontFamily: 'inherit', padding: '10px', cursor: 'pointer' }}>
                  CANCELAR
                </button>
                <button onClick={deletarConta} disabled={deletandoConta}
                  className="pixel-btn pixel-btn-red flex-1 text-xs py-2">
                  {deletandoConta ? 'DELETANDO...' : 'CONFIRMAR'}
                </button>
              </div>
            </div>
          )}
        </div>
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
