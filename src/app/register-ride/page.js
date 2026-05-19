'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularXPdoPedal, calcularNivel } from '@/lib/xp'
import { getBossAtual } from '@/lib/bosses'
import { calcularBadges } from '@/lib/badges'

export default function RegisterRide() {
  const [perfil, setPerfil]         = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando]     = useState(false)
  const [xpGanho, setXpGanho]       = useState(null)
  const [kmSalvo, setKmSalvo]       = useState(null)
  const [novasBadges, setNovasBadges] = useState([])
  const [kmTotal, setKmTotal]       = useState(0)
  const [maxKmAnterior, setMaxKmAnterior] = useState(0)
  const [novoRecorde, setNovoRecorde]     = useState(false)
  const [erro, setErro]             = useState('')
  const [mostrarDetalhes, setMostrarDetalhes] = useState(false)

  // Animação de contagem no sucesso
  const [displayXP, setDisplayXP] = useState(0)

  // Campos do formulário
  const [data, setData]         = useState(() => new Date().toISOString().split('T')[0])
  const [km, setKm]             = useState('')
  const [duracao, setDuracao]   = useState('')
  const [elevacao, setElevacao] = useState('')
  const [velMax, setVelMax]     = useState('')
  const [velMedia, setVelMedia] = useState('')
  const [stravaUrl, setStravaUrl] = useState('')

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  // Conta XP animado na tela de sucesso
  useEffect(() => {
    if (xpGanho === null) return
    setDisplayXP(0)
    let current = 0
    const step = Math.max(1, Math.floor(xpGanho / 25))
    const id = setInterval(() => {
      current = Math.min(current + step, xpGanho)
      setDisplayXP(current)
      if (current >= xpGanho) clearInterval(id)
    }, 40)
    return () => clearInterval(id)
  }, [xpGanho])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const [{ data: perfilData }, { data: ridesData }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('rides').select('km').eq('user_id', user.id),
    ])

    if (!perfilData) { router.push('/dashboard'); return }
    setPerfil(perfilData)
    const lista = ridesData || []
    setKmTotal(lista.reduce((a, r) => a + Number(r.km), 0))
    setMaxKmAnterior(lista.length > 0 ? Math.max(...lista.map(r => Number(r.km))) : 0)
    setCarregando(false)
  }

  // Cálculos do preview em tempo real
  const kmNum          = Number(km) || 0
  const xpBase         = km && kmNum > 0 ? Math.floor(kmNum * 10) : 0
  const multiplicadorN = (perfil?.streak_days || 0) >= 7 ? 2 : (perfil?.streak_days || 0) >= 3 ? 1.5 : 1
  const multiplicador  = multiplicadorN === 2 ? '2x' : multiplicadorN === 1.5 ? '1.5x' : '1x'
  const xpPreview      = kmNum > 0 ? calcularXPdoPedal(kmNum, perfil?.streak_days || 0) : 0
  const nivelAtual     = calcularNivel(perfil?.xp || 0)
  const nivelComXP     = calcularNivel((perfil?.xp || 0) + xpPreview)
  const subiriaDeNivel = nivelComXP.nivel > nivelAtual.nivel
  const boss           = getBossAtual()

  async function salvarPedal(e) {
    e.preventDefault()
    setSalvando(true)
    setErro('')
    setXpGanho(null)

    if (kmNum <= 0 || kmNum > 9999) {
      setErro('Km inválido.')
      setSalvando(false)
      return
    }

    const urlLimpa = stravaUrl.trim()
    const stravaValido = urlLimpa.startsWith('https://www.strava.com/') ||
                         urlLimpa.startsWith('https://strava.com/')
    if (urlLimpa && !stravaValido) {
      setErro('Cole um link válido do Strava (strava.com/activities/...).')
      setSalvando(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    const xp = calcularXPdoPedal(kmNum, perfil.streak_days)

    const hoje  = new Date().toISOString().split('T')[0]
    const ontem = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const ultimoPedal = perfil.last_ride_date
    let novoStreak = perfil.streak_days

    if (ultimoPedal === hoje) {
      // já pedalou hoje — streak não muda
    } else if (ultimoPedal === ontem) {
      novoStreak = perfil.streak_days + 1
    } else {
      novoStreak = 1
    }

    const { error: erroInsert } = await supabase.from('rides').insert({
      user_id:          user.id,
      km:               kmNum,
      duration_minutes: duracao  ? Number(duracao)  : null,
      elevation_meters: elevacao ? Number(elevacao) : null,
      max_speed:        velMax   ? Number(velMax)   : null,
      avg_speed:        velMedia ? Number(velMedia) : null,
      ride_date:        data,
      xp_earned:        xp,
      strava_url:       urlLimpa || null,
      verified:         urlLimpa.length > 0,
    })

    if (erroInsert) {
      setErro('Erro ao salvar pedal. Tente novamente.')
      setSalvando(false)
      return
    }

    await supabase.from('profiles').update({
      xp:             perfil.xp + xp,
      streak_days:    novoStreak,
      last_ride_date: hoje,
    }).eq('id', user.id)

    const { data: participacoes } = await supabase
      .from('challenge_participants')
      .select('id, total_value, challenges(start_date, end_date, type)')
      .eq('user_id', user.id)

    const ativas = (participacoes || []).filter(p => {
      const c = p.challenges
      return c && data >= c.start_date && data <= c.end_date
    })

    if (ativas.length > 0) {
      await Promise.all(
        ativas.map(p => {
          const tipo = p.challenges?.type
          const valor = tipo === 'elevation'
            ? (elevacao ? Number(elevacao) : 0)
            : kmNum
          return supabase.from('challenge_participants')
            .update({ total_value: Number(p.total_value || 0) + valor })
            .eq('id', p.id)
        })
      )
    }

    // Detecta badges recém-desbloqueadas
    const nivelAntesBadge = calcularNivel(perfil.xp).nivel
    const nivelDepoisBadge = calcularNivel(perfil.xp + xp).nivel
    const badgesAntes  = calcularBadges({ kmTotal, streakDias: perfil.streak_days, nivel: nivelAntesBadge })
    const badgesDepois = calcularBadges({ kmTotal: kmTotal + kmNum, streakDias: novoStreak, nivel: nivelDepoisBadge })
    setNovasBadges(badgesDepois.filter((b, i) => b.desbloqueada && !badgesAntes[i].desbloqueada))
    setNovoRecorde(maxKmAnterior > 0 && kmNum > maxKmAnterior)

    setKmSalvo(kmNum)
    setXpGanho(xp)
    setSalvando(false)
  }

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  // ─── Tela de sucesso ──────────────────────────────────────────────────────
  if (xpGanho !== null) {
    const nivelAntes  = calcularNivel(perfil.xp)
    const nivelDepois = calcularNivel(perfil.xp + xpGanho)
    const subiu       = nivelDepois.nivel > nivelAntes.nivel

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="pixel-box-gold p-6 max-w-xs w-full text-center">

          {/* XP animado */}
          <p style={{
            color: '#f0c030',
            fontSize: '36px',
            fontFamily: 'inherit',
            marginBottom: '4px',
            textShadow: '4px 4px 0 #664400',
            letterSpacing: '2px',
          }}>
            +{displayXP}
          </p>
          <p style={{ color: '#f0c030', fontSize: '8px', fontFamily: 'inherit', marginBottom: '16px', letterSpacing: '2px' }}>
            XP GANHO!
          </p>

          {/* Resumo */}
          <div style={{ borderTop: '2px solid #333', borderBottom: '2px solid #333', padding: '10px 0', marginBottom: '12px' }}>
            <p style={{ color: '#00ff41', fontSize: '8px', fontFamily: 'inherit', marginBottom: '6px' }}>
              ✓ {kmSalvo} KM REGISTRADO
            </p>
            <p style={{ color: stravaUrl.trim() ? '#00ff41' : '#444', fontSize: '6px', fontFamily: 'inherit' }}>
              {stravaUrl.trim() ? '✓ ATIVIDADE VERIFICADA' : '○ SEM LINK — NÃO VERIFICADO'}
            </p>
          </div>

          {/* Dano no boss */}
          <div style={{ background: '#0f0f0f', border: '2px solid #e74c3c', padding: '8px', marginBottom: '12px' }}>
            <p style={{ color: '#e74c3c', fontSize: '7px', fontFamily: 'inherit' }}>
              ⚔ DANO AO BOSS
            </p>
            <p style={{ color: '#fff', fontSize: '9px', fontFamily: 'inherit', marginTop: '4px' }}>
              -{kmSalvo} HP em {boss.emoji} {boss.nome}
            </p>
          </div>

          {/* Level up */}
          {subiu && (
            <div className="blink mb-4 p-3" style={{ border: '3px solid #f0c030' }}>
              <p style={{ color: '#f0c030', fontSize: '10px', fontFamily: 'inherit' }}>★ LEVEL UP! ★</p>
              <p style={{ color: '#fff', fontSize: '8px', fontFamily: 'inherit', marginTop: '6px' }}>
                LVL {nivelDepois.nivel} — {nivelDepois.titulo}
              </p>
            </div>
          )}

          {/* Recorde pessoal */}
          {novoRecorde && (
            <div className="blink mb-3 p-3" style={{ border: '3px solid #f0c030' }}>
              <p style={{ color: '#f0c030', fontSize: '9px', fontFamily: 'inherit' }}>
                🏅 NOVO RECORDE PESSOAL!
              </p>
              <p style={{ color: '#fff', fontSize: '7px', fontFamily: 'inherit', marginTop: '4px' }}>
                SEU MAIOR PEDAL: {Number(kmSalvo).toFixed(1)} KM
              </p>
            </div>
          )}

          {/* Badges desbloqueadas */}
          {novasBadges.length > 0 && (
            <div className="blink mb-3 p-3" style={{ border: '3px solid #9b59b6' }}>
              <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit', marginBottom: '8px' }}>
                ★ BADGE{novasBadges.length > 1 ? 'S' : ''} DESBLOQUEADA{novasBadges.length > 1 ? 'S' : ''}!
              </p>
              <div className="flex justify-center gap-3 flex-wrap">
                {novasBadges.map(b => (
                  <div key={b.id} className="text-center">
                    <div style={{ fontSize: '24px' }}>{b.icon}</div>
                    <div style={{ color: '#f0c030', fontSize: '5px', fontFamily: 'inherit', marginTop: '3px' }}>{b.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={() => {
              const texto = `🚴 Acabei de pedalar ${kmSalvo}km e ganhei ${xpGanho} XP no Ride Wars League! ⚔\nVem competir comigo: ride-wars-league.vercel.app`
              window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank')
            }}
            style={{ display: 'block', width: '100%', background: '#25d366', border: 'none',
              color: '#fff', padding: '12px', fontFamily: 'inherit', fontSize: '8px',
              cursor: 'pointer', marginTop: '12px', boxShadow: '3px 3px 0 #1a9e4a' }}>
            📱 COMPARTILHAR NO WHATSAPP
          </button>

          <button onClick={() => router.push('/dashboard')} className="pixel-btn mt-2 py-4 text-xs w-full">
            ▶ CONTINUAR
          </button>
        </div>
      </div>
    )
  }

  // ─── Formulário ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen pb-24 p-4">

      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red text-xs px-3 py-2">←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>REGISTRAR PEDAL</h1>
        </div>
      </div>

      {/* Streak / multiplicador */}
      <div className="pixel-box p-3 mb-4 flex justify-between items-center">
        <div>
          <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>STREAK ATUAL</span>
          <p style={{ color: '#f0c030', fontSize: '9px', fontFamily: 'inherit', marginTop: '2px' }}>
            🔥 {perfil.streak_days} DIAS
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>BÔNUS XP</span>
          <p style={{ color: multiplicadorN > 1 ? '#f0c030' : '#333', fontSize: '9px', fontFamily: 'inherit', marginTop: '2px' }}>
            {multiplicador}
          </p>
        </div>
      </div>

      {erro && (
        <p className="text-xs mb-4 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
      )}

      <form onSubmit={salvarPedal} className="flex flex-col gap-4">

        {/* Data */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>DATA DO PEDAL</label>
          <input type="date" value={data} onChange={e => setData(e.target.value)}
            required className="pixel-input" style={{ colorScheme: 'dark' }} />
        </div>

        {/* KM — campo principal */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>
            DISTÂNCIA (KM) <span style={{ color: '#e74c3c' }}>*</span>
          </label>
          <input type="number" value={km} onChange={e => setKm(e.target.value)}
            required min="0.1" max="9999" step="0.1"
            className="pixel-input" placeholder="0.0"
            style={{ fontSize: '14px' }} />

          {/* Preview de XP */}
          {xpPreview > 0 && (
            <div className="pixel-box-gold p-3 mt-2">
              <div className="flex justify-between items-center mb-1">
                <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>BASE ({kmNum} × 10)</span>
                <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>{xpBase} XP</span>
              </div>
              {multiplicadorN > 1 && (
                <div className="flex justify-between items-center mb-1">
                  <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>STREAK {multiplicador}</span>
                  <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>× {multiplicadorN}</span>
                </div>
              )}
              <div style={{ borderTop: '1px solid #333', paddingTop: '6px', marginTop: '4px' }}
                   className="flex justify-between items-center">
                <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>TOTAL</span>
                <span style={{ color: '#f0c030', fontSize: '14px', fontFamily: 'inherit', textShadow: '2px 2px 0 #664400' }}>
                  +{xpPreview} XP
                </span>
              </div>
              {subiriaDeNivel && (
                <p className="blink" style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit', marginTop: '6px', textAlign: 'center' }}>
                  ★ VOCÊ SOBE PARA NÍVEL {nivelComXP.nivel}!
                </p>
              )}
              <p style={{ color: '#e74c3c', fontSize: '6px', fontFamily: 'inherit', marginTop: '6px' }}>
                ⚔ -{Math.round(kmNum)} HP no {boss.emoji} {boss.nome}
              </p>
            </div>
          )}
        </div>

        {/* Link Strava — visível (importante para verificação) */}
        <div>
          <label className="block text-xs mb-1" style={{ color: '#9b59b6' }}>LINK DO STRAVA</label>
          <p style={{ color: '#444', fontSize: '6px', fontFamily: 'inherit', marginBottom: '8px' }}>
            OPCIONAL — COLA O LINK DA ATIVIDADE PARA VERIFICAR
          </p>
          <input type="url" value={stravaUrl} onChange={e => setStravaUrl(e.target.value)}
            className="pixel-input" placeholder="https://www.strava.com/activities/..." />
          {stravaUrl.trim() && (
            <p style={{ color: '#00ff41', fontSize: '6px', fontFamily: 'inherit', marginTop: '6px' }}>
              ✓ ATIVIDADE SERÁ VERIFICADA
            </p>
          )}
        </div>

        {/* Detalhes opcionais — colapsáveis */}
        <div>
          <button
            type="button"
            onClick={() => setMostrarDetalhes(v => !v)}
            style={{
              background: 'transparent', border: 'none', color: '#555',
              fontSize: '7px', fontFamily: 'inherit', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: '6px', padding: '4px 0',
            }}
          >
            <span>{mostrarDetalhes ? '▼' : '▶'}</span>
            DETALHES OPCIONAIS (DURAÇÃO · ELEVAÇÃO · VELOCIDADE)
          </button>

          {mostrarDetalhes && (
            <div className="flex flex-col gap-4 mt-3 p-3" style={{ border: '2px solid #333' }}>
              <div>
                <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>DURAÇÃO (MINUTOS)</label>
                <input type="number" value={duracao} onChange={e => setDuracao(e.target.value)}
                  min="1" max="1440" className="pixel-input" placeholder="60" />
              </div>
              <div>
                <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>ELEVAÇÃO (METROS)</label>
                <input type="number" value={elevacao} onChange={e => setElevacao(e.target.value)}
                  min="0" max="99999" className="pixel-input" placeholder="0" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>VEL. MÁX (KM/H)</label>
                  <input type="number" value={velMax} onChange={e => setVelMax(e.target.value)}
                    min="0" max="300" step="0.1" className="pixel-input" placeholder="0.0" />
                </div>
                <div>
                  <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>VEL. MÉD (KM/H)</label>
                  <input type="number" value={velMedia} onChange={e => setVelMedia(e.target.value)}
                    min="0" max="300" step="0.1" className="pixel-input" placeholder="0.0" />
                </div>
              </div>
            </div>
          )}
        </div>

        <button type="submit" disabled={salvando || !km}
          className="pixel-btn-start mt-2" style={{ display: 'block', opacity: (!km || salvando) ? 0.5 : 1 }}>
          {salvando ? 'SALVANDO...' : '★ REGISTRAR PEDAL'}
        </button>

      </form>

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
