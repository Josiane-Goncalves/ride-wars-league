'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularXPdoPedal, calcularNivel } from '@/lib/xp'

export default function RegisterRide() {
  const [perfil, setPerfil] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [xpGanho, setXpGanho] = useState(null)
  const [erro, setErro] = useState('')

  // Campos do formulário
  const [data, setData] = useState(() => new Date().toISOString().split('T')[0])
  const [km, setKm] = useState('')
  const [duracao, setDuracao] = useState('')
  const [elevacao, setElevacao] = useState('')
  const [velMax, setVelMax] = useState('')
  const [velMedia, setVelMedia] = useState('')
  const [stravaUrl, setStravaUrl] = useState('')

  const supabase = createClient()
  const router = useRouter()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: perfilData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!perfilData) { router.push('/dashboard'); return }
    setPerfil(perfilData)
    setCarregando(false)
  }

  // Preview do XP calculado em tempo real
  const xpPreview = km && Number(km) > 0
    ? calcularXPdoPedal(Number(km), perfil?.streak_days || 0)
    : 0

  async function salvarPedal(e) {
    e.preventDefault()
    setSalvando(true)
    setErro('')
    setXpGanho(null)

    const kmNum = Number(km)
    if (kmNum <= 0 || kmNum > 9999) {
      setErro('Km inválido.')
      setSalvando(false)
      return
    }

    const urlLimpa = stravaUrl.trim()
    if (urlLimpa && !urlLimpa.startsWith('https://www.strava.com/')) {
      setErro('Cole um link válido do Strava (strava.com/activities/...).')
      setSalvando(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    const xp = calcularXPdoPedal(kmNum, perfil.streak_days)

    // Calcula novo streak
    const hoje = new Date().toISOString().split('T')[0]
    const ontem = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    const ultimoPedal = perfil.last_ride_date
    let novoStreak = perfil.streak_days

    if (ultimoPedal === hoje) {
      // Já pedalou hoje — não altera streak
    } else if (ultimoPedal === ontem) {
      novoStreak = perfil.streak_days + 1
    } else {
      novoStreak = 1
    }

    // Insere o pedal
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

    // Atualiza XP, streak e last_ride_date no perfil
    await supabase.from('profiles').update({
      xp:             perfil.xp + xp,
      streak_days:    novoStreak,
      last_ride_date: hoje,
    }).eq('id', user.id)

    // Atualiza desafios ativos onde a data do pedal está no período do desafio
    const { data: participacoes } = await supabase
      .from('challenge_participants')
      .select('id, total_value, challenges(start_date, end_date)')
      .eq('user_id', user.id)

    const ativas = (participacoes || []).filter(p => {
      const c = p.challenges
      return c && data >= c.start_date && data <= c.end_date
    })

    if (ativas.length > 0) {
      await Promise.all(
        ativas.map(p =>
          supabase.from('challenge_participants')
            .update({ total_value: Number(p.total_value || 0) + kmNum })
            .eq('id', p.id)
        )
      )
    }

    setXpGanho(xp)
    setSalvando(false)
  }

  function voltarAoInicio() {
    router.push('/dashboard')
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
    const nivelAntes = calcularNivel(perfil.xp)
    const nivelDepois = calcularNivel(perfil.xp + xpGanho)
    const subiu = nivelDepois.nivel > nivelAntes.nivel

    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
        <div className="pixel-box-gold p-6 max-w-xs w-full">
          <p className="text-lg mb-4 blink" style={{ color: '#f0c030' }}>+{xpGanho}</p>
          <p className="text-xs mb-2" style={{ color: '#f0c030' }}>XP GANHO!</p>
          <p className="text-xs mb-2" style={{ color: '#00ff41' }}>{km} KM REGISTRADO</p>
          <p style={{ fontSize: '6px', fontFamily: 'inherit', marginBottom: '4px',
            color: stravaUrl.trim() ? '#00ff41' : '#555' }}>
            {stravaUrl.trim() ? '✓ ATIVIDADE VERIFICADA' : '○ SEM LINK — NÃO VERIFICADO'}
          </p>

          {subiu && (
            <div className="mt-4 p-3" style={{ border: '3px solid #f0c030' }}>
              <p className="text-xs blink" style={{ color: '#f0c030' }}>
                ★ LEVEL UP! ★
              </p>
              <p className="text-xs mt-1" style={{ color: '#fff' }}>
                LVL {nivelDepois.nivel} — {nivelDepois.titulo}
              </p>
            </div>
          )}

          <button
            onClick={voltarAoInicio}
            className="pixel-btn mt-6 w-full text-xs py-3"
          >
            ▶ CONTINUAR
          </button>
        </div>
      </div>
    )
  }

  // ─── Formulário ───────────────────────────────────────────────────────────
  const multiplicador = perfil.streak_days >= 7 ? '2x' : perfil.streak_days >= 3 ? '1.5x' : '1x'

  return (
    <div className="min-h-screen pb-20 p-4">

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red text-xs px-3 py-2">
          ←
        </Link>
        <div>
          <p className="text-xs" style={{ color: '#9b59b6' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>REGISTRAR PEDAL</h1>
        </div>
      </div>

      {/* Info streak */}
      <div className="pixel-box p-3 mb-5 flex justify-between items-center">
        <span className="text-xs" style={{ color: '#555' }}>
          STREAK: {perfil.streak_days} 🔥
        </span>
        <span className="text-xs" style={{ color: '#f0c030' }}>
          BÔNUS: {multiplicador}
        </span>
      </div>

      {erro && (
        <p className="text-xs mb-4 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>
          ✗ {erro}
        </p>
      )}

      <form onSubmit={salvarPedal} className="flex flex-col gap-4">

        {/* Data */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>DATA DO PEDAL</label>
          <input
            type="date"
            value={data}
            onChange={e => setData(e.target.value)}
            required
            className="pixel-input"
            style={{ colorScheme: 'dark' }}
          />
        </div>

        {/* KM */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>
            DISTÂNCIA (KM) *
          </label>
          <input
            type="number"
            value={km}
            onChange={e => setKm(e.target.value)}
            required
            min="0.1"
            max="9999"
            step="0.1"
            className="pixel-input"
            placeholder="0.0"
          />
          {xpPreview > 0 && (
            <p className="text-xs mt-2" style={{ color: '#f0c030' }}>
              + {xpPreview} XP
            </p>
          )}
        </div>

        {/* Duração */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>
            DURAÇÃO (MINUTOS)
          </label>
          <input
            type="number"
            value={duracao}
            onChange={e => setDuracao(e.target.value)}
            min="1"
            max="1440"
            className="pixel-input"
            placeholder="60"
          />
        </div>

        {/* Elevação */}
        <div>
          <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>
            ELEVAÇÃO (METROS)
          </label>
          <input
            type="number"
            value={elevacao}
            onChange={e => setElevacao(e.target.value)}
            min="0"
            max="99999"
            className="pixel-input"
            placeholder="0"
          />
        </div>

        {/* Velocidades */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>VEL. MÁX (KM/H)</label>
            <input
              type="number"
              value={velMax}
              onChange={e => setVelMax(e.target.value)}
              min="0"
              max="300"
              step="0.1"
              className="pixel-input"
              placeholder="0.0"
            />
          </div>
          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>VEL. MÉD (KM/H)</label>
            <input
              type="number"
              value={velMedia}
              onChange={e => setVelMedia(e.target.value)}
              min="0"
              max="300"
              step="0.1"
              className="pixel-input"
              placeholder="0.0"
            />
          </div>
        </div>

        {/* Link do Strava */}
        <div>
          <label className="block text-xs mb-1" style={{ color: '#9b59b6' }}>
            LINK DO STRAVA
          </label>
          <p style={{ color: '#444', fontSize: '6px', fontFamily: 'inherit', marginBottom: '8px' }}>
            OPCIONAL — COLA O LINK DA ATIVIDADE
          </p>
          <input
            type="url"
            value={stravaUrl}
            onChange={e => setStravaUrl(e.target.value)}
            className="pixel-input"
            placeholder="https://www.strava.com/activities/..."
          />
          {stravaUrl.trim() && (
            <p style={{ color: '#00ff41', fontSize: '6px', fontFamily: 'inherit', marginTop: '6px' }}>
              ✓ ATIVIDADE SERÁ VERIFICADA
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={salvando || !km}
          className="pixel-btn mt-2 py-4 text-xs"
        >
          {salvando ? 'SALVANDO...' : '★ REGISTRAR PEDAL'}
        </button>
      </form>

      {/* Nav inferior */}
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
