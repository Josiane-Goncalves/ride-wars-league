'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import { getBossAtual, getSegundosAteFimDaSemana, getSegundosAteMeioNoite, formatarCountdown, getWeekKey } from '@/lib/bosses'
import { getMissoesDodia, getMissoesDaSemana } from '@/lib/missions'
import { calcularBadges } from '@/lib/badges'
import ToastContainer, { useToasts } from '@/components/Toast'
import { getMensagemById } from '@/lib/taunts'
import Avatar, { AvatarPicker } from '@/components/Avatar'
import Onboarding from '@/components/Onboarding'
import TauntAlert from '@/components/TauntAlert'
import WeeklySummary from '@/components/WeeklySummary'

export default function Dashboard() {
  const [perfil, setPerfil]               = useState(null)
  const [kmSemana, setKmSemana]           = useState(0)
  const [kmMes, setKmMes]                 = useState(0)
  const [kmTotal, setKmTotal]             = useState(0)
  const [ranking, setRanking]             = useState([])
  const [rankingSemanal, setRankingSemanal] = useState([])
  const [carregando, setCarregando]       = useState(true)
  const [bossDerotado, setBossDerrotado]    = useState(false)
  const [countdown, setCountdown]           = useState('')
  const [missoesCompletas, setMissoesCompletas]           = useState(new Set())
  const [missoesSemanaisCompletas, setMissoesSemanaisCompletas] = useState(new Set())
  const [maxKmHoje, setMaxKmHoje]           = useState(0)
  const [pedaisSemana, setPedaisSemana]     = useState(0)
  const [streakCountdown, setStreakCountdown] = useState('')
  const [tauntsNaoLidos, setTauntsNaoLidos]   = useState(0)
  const [tauntsRecebidos, setTauntsRecebidos] = useState([])
  const { toasts, addToast }                  = useToasts()

  const [mostrarOnboarding, setMostrarOnboarding]     = useState(false)
  const [mostrarAlertaTaunt, setMostrarAlertaTaunt]   = useState(false)
  const [mostrarResumoSemanal, setMostrarResumoSemanal] = useState(false)
  const [resumoKm, setResumoKm]   = useState(0)
  const [resumoPedais, setResumoPedais] = useState(0)

  // Estado do formulário de primeiro acesso
  const [configurandoPerfil, setConfigurandoPerfil] = useState(false)
  const [apelido, setApelido]           = useState('')
  const [avatarGenero, setAvatarGenero] = useState('female')
  const [avatarId, setAvatarId]         = useState('corvo')
  const [bikeName, setBikeName]         = useState('')
  const [erro, setErro]                 = useState('')
  const [salvando, setSalvando]         = useState(false)

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  useEffect(() => {
    function tick() {
      setCountdown(formatarCountdown(getSegundosAteFimDaSemana()))
      setStreakCountdown(formatarCountdown(getSegundosAteMeioNoite()))
    }
    tick()
    const id = setInterval(tick, 60000)
    return () => clearInterval(id)
  }, [])

  // Marca taunts como lidos 3s após carregar (usuário já viu a notificação)
  useEffect(() => {
    if (tauntsNaoLidos === 0) return
    const id = setTimeout(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const ids = tauntsRecebidos.filter(t => !t.seen).map(t => t.id)
      if (ids.length > 0) {
        await supabase.from('taunts').update({ seen: true }).in('id', ids)
        setTauntsNaoLidos(0)
        setTauntsRecebidos(t => t.map(x => ({ ...x, seen: true })))
      }
    }, 3000)
    return () => clearTimeout(id)
  }, [tauntsNaoLidos])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    let { data: perfilData } = await supabase
      .from('profiles').select('*').eq('id', user.id).single()

    if (!perfilData) {
      const nickname = localStorage.getItem('rwl_pending_nickname') || ''
      const avatar   = localStorage.getItem('rwl_pending_avatar')   || 'female'
      setApelido(nickname)
      setAvatarGenero(avatar)
      setConfigurandoPerfil(true)
      setCarregando(false)
      return
    }

    await carregarStats(user.id, perfilData)
  }

  async function carregarStats(userId, perfilData) {
    const inicioSemana = new Date()
    inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay())
    inicioSemana.setHours(0, 0, 0, 0)
    const dataSemana = inicioSemana.toISOString().split('T')[0]

    const inicioMes = new Date()
    inicioMes.setDate(1)
    inicioMes.setHours(0, 0, 0, 0)

    const weekKey = getWeekKey()

    const hoje = new Date().toISOString().split('T')[0]

    const [
      { data: s }, { data: m }, { data: rank }, { data: todos }, { data: semRaw }, { data: bossRow }, { data: missaoRows }, { data: tauntRows }, { data: missaoSemRows }
    ] = await Promise.all([
      supabase.from('rides').select('km, ride_date').eq('user_id', userId)
        .gte('ride_date', dataSemana),
      supabase.from('rides').select('km').eq('user_id', userId)
        .gte('ride_date', inicioMes.toISOString().split('T')[0]),
      supabase.from('profiles').select('id, nickname, xp')
        .order('xp', { ascending: false }).limit(3),
      supabase.from('rides').select('km, ride_date').eq('user_id', userId),
      supabase.from('rides')
        .select('user_id, km, profiles(id, nickname)')
        .gte('ride_date', dataSemana),
      supabase.from('boss_defeats')
        .select('id').eq('user_id', userId).eq('boss_week', weekKey).maybeSingle(),
      supabase.from('mission_completions')
        .select('mission_id').eq('user_id', userId).eq('mission_date', hoje),
      supabase.from('taunts')
        .select('id, message_key, seen, from_user_id, group_id, profiles!taunts_from_user_id_fkey(nickname)')
        .eq('to_user_id', userId).order('created_at', { ascending: false }).limit(5),
      supabase.from('mission_completions')
        .select('mission_id').eq('user_id', userId).eq('mission_date', weekKey),
    ])

    const kmSemanaVal  = (s || []).reduce((a, r) => a + Number(r.km), 0)
    const maxKmHojeVal = Math.max(0, ...(s || []).filter(r => r.ride_date === hoje).map(r => Number(r.km)))
    const pedaisSemVal = (s || []).length
    const boss         = getBossAtual()
    const bossDerr     = !!(bossRow || kmSemanaVal >= boss.hp)

    // Award XP ao derrotar o boss pela primeira vez
    if (!bossRow && kmSemanaVal >= boss.hp) {
      await supabase.from('boss_defeats').insert({ user_id: userId, boss_week: weekKey, xp_earned: boss.xp })
      perfilData = { ...perfilData, xp: (perfilData.xp || 0) + boss.xp }
    }

    // Verifica missões do dia e premia as recém-completadas
    const completadasJa = new Set((missaoRows || []).map(r => r.mission_id))
    const dadosMissao   = {
      pedalouHoje:  perfilData.last_ride_date === hoje,
      maxKmHoje:    maxKmHojeVal,
      streakDias:   perfilData.streak_days,
      pedaisSemana: pedaisSemVal,
      kmSemana:     kmSemanaVal,
      bossHp:       boss.hp,
      bossDerrotado: bossDerr,
    }
    const missoesHoje  = getMissoesDodia(hoje)
    const novasCompletas = missoesHoje.filter(m => m.xp > 0 && !completadasJa.has(m.id) && m.checar(dadosMissao))

    if (novasCompletas.length > 0) {
      const xpMissoes = novasCompletas.reduce((sum, m) => sum + m.xp, 0)
      await Promise.all([
        ...novasCompletas.map(m =>
          supabase.from('mission_completions').insert({ user_id: userId, mission_id: m.id, mission_date: hoje, xp_earned: m.xp })
        ),
        supabase.from('profiles').update({ xp: perfilData.xp + xpMissoes }).eq('id', userId),
      ])
      perfilData = { ...perfilData, xp: perfilData.xp + xpMissoes }
      novasCompletas.forEach(m => completadasJa.add(m.id))
    }

    setBossDerrotado(bossDerr)
    setMaxKmHoje(maxKmHojeVal)
    setPedaisSemana(pedaisSemVal)
    setMissoesCompletas(completadasJa)
    setTauntsRecebidos(tauntRows || [])
    setTauntsNaoLidos((tauntRows || []).filter(t => !t.seen).length)

    // Toasts para conquistas recém-creditadas
    const toastFila = []
    if (!bossRow && kmSemanaVal >= boss.hp)
      toastFila.push({ m: `⚔ BOSS DERROTADO! +${boss.xp} XP`, t: 'boss' })
    novasCompletas.forEach(mc =>
      toastFila.push({ m: `✓ ${mc.texto} +${mc.xp} XP`, t: 'missao' })
    )

    // Missões semanais
    const completadasSemanaJa = new Set((missaoSemRows || []).map(r => r.mission_id))
    const missoesSemana = getMissoesDaSemana(weekKey)
    const novasSemanais = missoesSemana.filter(m => !completadasSemanaJa.has(m.id) && m.checar(dadosMissao))
    if (novasSemanais.length > 0) {
      const xpSem = novasSemanais.reduce((sum, m) => sum + m.xp, 0)
      await Promise.all([
        ...novasSemanais.map(m =>
          supabase.from('mission_completions').insert({ user_id: userId, mission_id: m.id, mission_date: weekKey, xp_earned: m.xp })
        ),
        supabase.from('profiles').update({ xp: perfilData.xp + xpSem }).eq('id', userId),
      ])
      perfilData = { ...perfilData, xp: perfilData.xp + xpSem }
      novasSemanais.forEach(m => completadasSemanaJa.add(m.id))
    }
    setMissoesSemanaisCompletas(completadasSemanaJa)
    novasSemanais.forEach(m =>
      toastFila.push({ m: `✓ ${m.texto} +${m.xp} XP`, t: 'missao' })
    )

    if (toastFila.length > 0) {
      toastFila.forEach(({ m: msg, t: tipo }, i) => {
        setTimeout(() => addToast(msg, tipo), i * 600)
      })
    }

    if (typeof window !== 'undefined' && !localStorage.getItem('rwl_onboarding_done')) {
      setMostrarOnboarding(true)
    }

    const tauntsNaoLidosData = (tauntRows || []).filter(t => !t.seen)
    if (tauntsNaoLidosData.length > 0) {
      setMostrarAlertaTaunt(true)
    }

    // Resumo semanal — mostra uma vez por semana na primeira abertura
    if (typeof window !== 'undefined') {
      const storedKey = localStorage.getItem('rwl_weekly_recap')
      if (storedKey !== weekKey) {
        const iniAnterior = new Date()
        iniAnterior.setDate(iniAnterior.getDate() - iniAnterior.getDay() - 7)
        iniAnterior.setHours(0, 0, 0, 0)
        const fimAnterior = new Date(iniAnterior)
        fimAnterior.setDate(fimAnterior.getDate() + 6)
        const iniStr = iniAnterior.toISOString().split('T')[0]
        const fimStr = fimAnterior.toISOString().split('T')[0]
        const ridesAnt = (todos || []).filter(r => r.ride_date >= iniStr && r.ride_date <= fimStr)
        const kmAnt = ridesAnt.reduce((a, r) => a + Number(r.km), 0)
        if (kmAnt > 0) {
          setResumoKm(kmAnt)
          setResumoPedais(ridesAnt.length)
          setMostrarResumoSemanal(true)
        } else {
          localStorage.setItem('rwl_weekly_recap', weekKey)
        }
      }
    }

    setPerfil(perfilData)
    setKmSemana(kmSemanaVal.toFixed(1))
    setKmMes(((m || []).reduce((a, r) => a + Number(r.km), 0)).toFixed(1))
    setKmTotal((todos || []).reduce((a, r) => a + Number(r.km), 0))
    setRanking(rank || [])

    // Agrega ranking semanal por user_id (pode retornar só o próprio se RLS restritivo)
    const mapa = {}
    for (const r of (semRaw || [])) {
      const uid = r.user_id
      if (!mapa[uid]) mapa[uid] = { id: uid, nickname: r.profiles?.nickname || '...', km: 0 }
      mapa[uid].km += Number(r.km)
    }
    setRankingSemanal(Object.values(mapa).sort((a, b) => b.km - a.km).slice(0, 5))

    setCarregando(false)
  }

  async function salvarPerfil(e) {
    e.preventDefault()
    setSalvando(true)
    setErro('')

    if (!apelido.trim()) {
      setErro('Apelido é obrigatório.')
      setSalvando(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    const { error } = await supabase.from('profiles').insert({
      id:            user.id,
      nickname:      apelido.trim(),
      avatar_gender: avatarGenero,
      avatar_id:     avatarId,
      bike_name:     bikeName.trim(),
    })

    if (error) {
      setErro('Apelido já em uso. Escolha outro.')
      setSalvando(false)
      return
    }

    localStorage.removeItem('rwl_pending_nickname')
    localStorage.removeItem('rwl_pending_avatar')
    setCarregando(true)
    setConfigurandoPerfil(false)
    await carregar()
  }

  async function sair() {
    await supabase.auth.signOut()
    router.push('/')
  }

  // ─── Loading ──────────────────────────────────────────────────────────────
  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  // ─── Primeiro acesso: configurar personagem ───────────────────────────────
  if (configurandoPerfil) {
    return (
      <div className="min-h-screen p-4 overflow-y-auto">
        <div className="max-w-sm mx-auto py-6">
          <h1 className="text-xs mb-1 text-center" style={{ color: '#f0c030' }}>BEM-VINDO!</h1>
          <p className="text-xs mb-6 text-center" style={{ color: '#9b59b6' }}>CRIE SEU PERSONAGEM</p>

          {erro && (
            <p className="text-xs mb-4 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>
              ✗ {erro}
            </p>
          )}

          <form onSubmit={salvarPerfil} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>APELIDO</label>
              <input type="text" value={apelido} onChange={e => setApelido(e.target.value)}
                required maxLength={20} className="pixel-input" placeholder="SeuApelido" />
            </div>

            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>ESCOLHA SEU AVATAR</label>
              <AvatarPicker value={avatarId} onChange={setAvatarId} stats={{ kmTotal: 0, streakDays: 0, nivel: 1 }} />
            </div>

            <div>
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

            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>APELIDO DA BIKE</label>
              <input type="text" value={bikeName} onChange={e => setBikeName(e.target.value)}
                maxLength={30} className="pixel-input" placeholder="Trovão Roxo" />
            </div>
            <button type="submit" disabled={salvando} className="pixel-btn pixel-btn-purple mt-2">
              {salvando ? 'SALVANDO...' : '★ ENTRAR NO JOGO'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ─── Dashboard HUD ────────────────────────────────────────────────────────
  if (!perfil) return null
  const nivel       = calcularNivel(perfil.xp)
  const boss        = getBossAtual()
  const hpPercent   = Math.min(Math.round((Number(kmSemana) / boss.hp) * 100), 100)
  const hoje        = new Date().toISOString().split('T')[0]
  const ontem       = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  const pedalouHoje = perfil.last_ride_date === hoje
  const META_SEMANAL = perfil.weekly_goal || 50
  const streakEmRisco = perfil.streak_days >= 2 && !pedalouHoje && perfil.last_ride_date === ontem

  const missoesHoje      = getMissoesDodia(hoje)
  const missoesDaSemana  = getMissoesDaSemana(getWeekKey())
  const dadosMissaoUI  = {
    pedalouHoje, maxKmHoje, streakDias: perfil.streak_days,
    pedaisSemana, kmSemana: Number(kmSemana),
    bossHp: boss.hp, bossDerrotado: bossDerotado,
  }

  // Feed de atividade
  const feedEventos = []
  if (pedalouHoje)                  feedEventos.push({ icon: '▶', texto: 'PEDAL REGISTRADO HOJE',       cor: '#00ff41' })
  if (perfil.streak_days >= 7)      feedEventos.push({ icon: '⚡', texto: `STREAK MÁXIMO ${perfil.streak_days}D!`, cor: '#f0c030' })
  else if (perfil.streak_days >= 3) feedEventos.push({ icon: '🔥', texto: `STREAK ${perfil.streak_days} DIAS`,    cor: '#f0c030' })
  if (Number(kmSemana) >= META_SEMANAL) feedEventos.push({ icon: '🎯', texto: 'META SEMANAL ATINGIDA!',   cor: '#00ff41' })
  if (nivel.nivel >= 2)             feedEventos.push({ icon: '★',  texto: `NÍV ${nivel.nivel} — ${nivel.titulo}`, cor: '#9b59b6' })
  if (feedEventos.length === 0)     feedEventos.push({ icon: '○',  texto: 'PEDAL HOJE E GANHE XP',        cor: '#333' })

  const BADGES = calcularBadges({ kmTotal, streakDias: perfil.streak_days, nivel: nivel.nivel })

  // Temporada
  const FIM_SEASON      = new Date('2026-06-30')
  const diasRestantes   = Math.max(0, Math.ceil((FIM_SEASON - new Date()) / 86400000))
  const META_SEASON_XP  = 30000
  const progressoSeason = Math.min(Math.round((perfil.xp / META_SEASON_XP) * 100), 100)

  const medalhas = ['🥇', '🥈', '🥉', '4.', '5.']

  return (
    <div className="min-h-screen pb-20 p-3">
    <div className="max-w-5xl mx-auto">

      {/* ── Header (largura total) ─────────────────────────────────────── */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-2">
          <Avatar avatarId={perfil.avatar_id || 'corvo'} size={1} />
          <div>
            <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
            <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>{perfil.nickname}</h1>
            {perfil.bike_name && (
              <p style={{ color: '#444', fontSize: '7px', fontFamily: 'inherit', marginTop: '3px' }}>🚲 {perfil.bike_name}</p>
            )}
          </div>
        </div>
        <button onClick={sair} className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>
          SAIR
        </button>
      </div>

      {/* ── Banner: streak em risco ───────────────────────────────────── */}
      {streakEmRisco && (
        <div className="streak-alert p-3 mb-4 flex items-center justify-between gap-3">
          <div>
            <p style={{ color: '#e74c3c', fontSize: '8px', fontFamily: 'inherit', marginBottom: '4px' }}>
              ⚠ STREAK EM RISCO!
            </p>
            <p style={{ color: '#fff', fontSize: '10px', fontFamily: 'inherit' }}>
              🔥 {perfil.streak_days} DIAS VÃO QUEBRAR
            </p>
            <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '3px' }}>
              {streakCountdown} restantes
            </p>
          </div>
          <Link href="/register-ride"
            className="pixel-btn pixel-btn-red"
            style={{ fontSize: '7px', padding: '10px 12px', whiteSpace: 'nowrap', flexShrink: 0 }}>
            PEDALAR AGORA
          </Link>
        </div>
      )}

      {/* ── Grid de 2 colunas no desktop ──────────────────────────────── */}
      <div className="md:grid md:grid-cols-2 md:gap-4">

        {/* ════ COLUNA ESQUERDA ════════════════════════════════════════ */}
        <div>

          {/* Boss Semanal */}
          <div className={bossDerotado ? 'pixel-box-gold mb-3 p-3' : 'pixel-box mb-3 p-3'}
               style={bossDerotado ? { borderColor: '#f0c030' } : { borderColor: '#e74c3c' }}>
            <div className="flex justify-between items-center mb-2">
              <span style={{ color: bossDerotado ? '#f0c030' : '#e74c3c', fontSize: '7px', fontFamily: 'inherit' }}>
                {bossDerotado ? '✓ BOSS DERROTADO!' : '⚔ BOSS DA SEMANA'}
              </span>
              {!bossDerotado && (
                <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>⏱ {countdown}</span>
              )}
            </div>

            <div className="flex items-center gap-3 mb-3">
              <span style={{ fontSize: '32px', lineHeight: 1 }}>{boss.emoji}</span>
              <div>
                <p style={{ color: '#fff', fontSize: '8px', fontFamily: 'inherit', marginBottom: '3px' }}>{boss.nome}</p>
                <p style={{ color: '#444', fontSize: '6px', fontFamily: 'inherit' }}>{boss.desc}</p>
              </div>
            </div>

            {/* HP bar */}
            <div className="flex items-center gap-2 mb-1">
              <span style={{ color: '#e74c3c', fontSize: '6px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>HP</span>
              <div style={{ flex: 1, background: '#0f0f0f', border: `2px solid ${bossDerotado ? '#f0c030' : '#e74c3c'}`, height: '12px', position: 'relative' }}>
                <div style={{
                  width: `${hpPercent}%`,
                  height: '100%',
                  background: bossDerotado
                    ? 'linear-gradient(90deg, #f0c030, #ffee88)'
                    : 'linear-gradient(90deg, #cc0000, #ff4444)',
                  transition: 'width 0.8s ease',
                }} />
              </div>
              <span style={{ color: bossDerotado ? '#f0c030' : '#00ff41', fontSize: '6px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                {Number(kmSemana).toFixed(0)}/{boss.hp}km
              </span>
            </div>

            <div className="flex justify-between items-center mt-2">
              <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                RECOMPENSA: +{boss.xp} XP
              </span>
              {bossDerotado && (
                <span style={{ color: '#f0c030', fontSize: '6px', fontFamily: 'inherit' }}>+{boss.xp} XP GANHOS!</span>
              )}
            </div>
          </div>

          {/* XP HUD */}
          <div className="pixel-box-gold p-3 mb-3">
            <div className="flex justify-between items-center mb-2">
              <span style={{ color: '#f0c030', fontSize: '8px', fontFamily: 'inherit' }}>
                LVL {nivel.nivel} — {nivel.titulo}
              </span>
              <span style={{ color: '#9b59b6', fontSize: '8px', fontFamily: 'inherit' }}>
                {perfil.xp} XP
              </span>
            </div>
            <div className="xp-bar-container" style={{ height: '18px', position: 'relative' }}>
              <div className="xp-bar-fill" style={{ width: `${nivel.progresso}%` }} />
              <span style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '6px', fontFamily: 'inherit',
                color: '#000', mixBlendMode: 'difference', filter: 'invert(1)',
              }}>
                {nivel.progresso}%
              </span>
            </div>
            {nivel.xpParaProximo > 0 && (
              <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '4px' }}>
                {nivel.xpParaProximo} XP para nível {nivel.nivel + 1}
              </p>
            )}
          </div>

          {/* Botão START — ação principal */}
          <Link href="/register-ride" className="pixel-btn-start mb-3" style={{ display: 'block' }}>
            <div style={{ fontSize: '7px', marginBottom: '6px', letterSpacing: '3px', opacity: 0.8 }}>▶ PRESS START ◀</div>
            <div style={{ fontSize: '12px' }}>REGISTRAR PEDAL</div>
          </Link>

          {/* Stats strip */}
          <div className="grid grid-cols-4 gap-1 mb-3">
            {[
              { icon: '📅', valor: kmSemana,            label: 'KM/SEM', cor: '#00ff41' },
              { icon: '🗓',  valor: kmMes,               label: 'KM/MÊS', cor: '#00ff41' },
              { icon: streakEmRisco ? '⚠' : '🔥', valor: perfil.streak_days, label: 'STREAK', cor: streakEmRisco ? '#e74c3c' : '#f0c030', risco: streakEmRisco },
              { icon: '⭐',  valor: nivel.nivel,          label: 'NÍVEL',  cor: '#f0c030' },
            ].map(({ icon, valor, label, cor, risco }) => (
              <div key={label} className="stat-cell" style={risco ? { borderColor: '#e74c3c' } : {}}>
                <div style={{ fontSize: '14px', lineHeight: 1, marginBottom: '4px' }}>{icon}</div>
                <div style={{ color: cor, fontSize: '9px', fontFamily: 'inherit', marginBottom: '2px' }}>{valor}</div>
                <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Missões diárias */}
          <div className="pixel-box-purple mb-3">
            <div className="flex items-center justify-between px-3 pt-2 pb-1">
              <span style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>▸ MISSÕES DIÁRIAS</span>
              <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                {missoesHoje.filter(m => missoesCompletas.has(m.id) || m.checar(dadosMissaoUI)).length}/3
              </span>
            </div>
            {missoesHoje.map((missao) => {
              const completa = missoesCompletas.has(missao.id) || missao.checar(dadosMissaoUI)
              return (
                <div key={missao.id} className="mission-row">
                  <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>
                    {completa ? '✓' : '○'}
                  </span>
                  <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>{missao.icon}</span>
                  <span style={{ color: completa ? '#00ff41' : '#555', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>
                    {missao.texto}
                  </span>
                  {missao.xp > 0 && (
                    <span style={{ color: completa ? '#f0c030' : '#333', fontSize: '6px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                      {completa ? '✓' : '+'}{missao.xp}XP
                    </span>
                  )}
                </div>
              )
            })}
          </div>

          {/* Missões semanais */}
          <div className="pixel-box mb-3" style={{ borderColor: '#9b59b6' }}>
            <div className="flex items-center justify-between px-3 pt-2 pb-1">
              <span style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>▸ MISSÕES SEMANAIS</span>
              <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                {missoesDaSemana.filter(m => missoesSemanaisCompletas.has(m.id) || m.checar(dadosMissaoUI)).length}/2
              </span>
            </div>
            {missoesDaSemana.map(missao => {
              const completa = missoesSemanaisCompletas.has(missao.id) || missao.checar(dadosMissaoUI)
              return (
                <div key={missao.id} className="mission-row">
                  <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>{completa ? '✓' : '○'}</span>
                  <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>{missao.icon}</span>
                  <span style={{ color: completa ? '#00ff41' : '#555', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>
                    {missao.texto}
                  </span>
                  <span style={{ color: completa ? '#f0c030' : '#333', fontSize: '6px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                    {completa ? '✓' : '+'}{missao.xp}XP
                  </span>
                </div>
              )
            })}
          </div>

          {/* Grupos */}
          <Link href="/groups" className="pixel-btn pixel-btn-purple text-xs py-3 mb-3" style={{ display: 'block' }}>
            ⚔ VER GRUPOS E DESAFIOS
          </Link>

        </div>{/* fim coluna esquerda */}

        {/* ════ COLUNA DIREITA ════════════════════════════════════════ */}
        <div>

          {/* Provocações recebidas */}
          {tauntsRecebidos.length > 0 && (
            <div className="pixel-box mb-3" style={{ borderColor: tauntsNaoLidos > 0 ? '#00ff41' : '#333' }}>
              <div className="flex items-center justify-between px-3 pt-2 pb-1">
                <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>
                  ⚔ PROVOCAÇÕES
                  {tauntsNaoLidos > 0 && (
                    <span style={{ color: '#e74c3c', marginLeft: '6px', fontSize: '6px' }}>
                      {tauntsNaoLidos} NOVA{tauntsNaoLidos > 1 ? 'S' : ''}
                    </span>
                  )}
                </span>
              </div>
              {tauntsRecebidos.map(t => (
                <div key={t.id} className="feed-item" style={{ opacity: t.seen ? 0.5 : 1 }}>
                  <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>⚔</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: '#555', fontSize: '5px', fontFamily: 'inherit' }}>
                      {t.profiles?.nickname || '???'}
                    </p>
                    <p style={{ color: t.seen ? '#444' : '#00ff41', fontSize: '6px', fontFamily: 'inherit', marginTop: '2px' }}>
                      {getMensagemById(t.message_key).texto}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Feed de Atividade */}
          <div className="pixel-box mb-3">
            <div className="flex items-center justify-between px-3 pt-2 pb-1">
              <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ ATIVIDADE</span>
              <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>RECENTE</span>
            </div>
            {feedEventos.map((ev, i) => (
              <div key={i} className="feed-item">
                <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>{ev.icon}</span>
                <span style={{ color: ev.cor, fontSize: '7px', fontFamily: 'inherit', lineHeight: 1.4 }}>
                  {ev.texto}
                </span>
              </div>
            ))}
          </div>

          {/* Badges */}
          <div className="pixel-box mb-3">
            <div className="flex items-center justify-between px-3 pt-2 pb-2">
              <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ CONQUISTAS</span>
              <Link href="/profile" style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                {BADGES.filter(b => b.desbloqueada).length}/{BADGES.length} VER →
              </Link>
            </div>
            <div className="grid grid-cols-5 gap-1 px-3 pb-3">
              {BADGES.slice(0, 10).map(b => (
                <div key={b.id} className={`badge-slot${b.desbloqueada ? ' unlocked' : ''}`}>
                  <span style={{ fontSize: '18px', lineHeight: 1 }}>{b.icon}</span>
                  <span style={{
                    fontSize: '5px', fontFamily: 'inherit', textAlign: 'center', lineHeight: 1.3,
                    color: b.desbloqueada ? '#f0c030' : '#333',
                  }}>
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Banner temporada encerramento */}
          {diasRestantes <= 7 && diasRestantes > 0 && (
            <div className="blink pixel-box mb-3 p-3" style={{ borderColor: '#f0c030' }}>
              <p style={{ color: '#f0c030', fontSize: '8px', fontFamily: 'inherit', marginBottom: '4px' }}>
                ⚠ SEASON 01 ENCERRA EM {diasRestantes} DIA{diasRestantes !== 1 ? 'S' : ''}!
              </p>
              <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                CORRA PARA SUBIR NO RANKING!
              </p>
            </div>
          )}

          {/* Temporada */}
          <div className="pixel-box-purple mb-3 p-3">
            <div className="flex justify-between items-center mb-2">
              <Link href="/season/1" style={{ color: '#9b59b6', fontSize: '8px', fontFamily: 'inherit', textDecoration: 'none' }}>
                SEASON 01 →
              </Link>
              <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>
                {diasRestantes}D RESTANTES
              </span>
            </div>
            <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '6px' }}>
              TOMB SEASON — META: {META_SEASON_XP} XP
            </p>
            <div className="xp-bar-container" style={{ height: '12px', position: 'relative', borderColor: '#9b59b6' }}>
              <div className="season-bar-fill" style={{ width: `${progressoSeason}%` }} />
              <span style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: '5px', fontFamily: 'inherit', color: '#fff',
              }}>
                {perfil.xp}/{META_SEASON_XP}
              </span>
            </div>
          </div>

          {/* Ranking Semanal */}
          <div className="pixel-box mb-3">
            <div className="flex items-center justify-between px-3 pt-2 pb-1">
              <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ RANKING SEMANAL</span>
              <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>KM</span>
            </div>
            {rankingSemanal.length <= 1 ? (
              <div className="px-3 pb-3 pt-1">
                <p style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit' }}>SEM RIVAIS ESTA SEMANA</p>
                <p style={{ color: '#9b59b6', fontSize: '6px', fontFamily: 'inherit', marginTop: '4px' }}>
                  CONVIDE AMIGOS PARA GRUPOS ↓
                </p>
              </div>
            ) : (
              <div className="pb-2">
                {rankingSemanal.map((jogador, i) => {
                  const éVocê = jogador.id === perfil.id
                  return (
                    <div key={jogador.id} className="mission-row" style={éVocê ? { background: '#0f1f0f' } : {}}>
                      <span style={{ fontSize: '12px', width: '20px' }}>{medalhas[i] || `${i+1}.`}</span>
                      {éVocê
                        ? <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>{jogador.nickname} ◀</span>
                        : <Link href={`/profile/${jogador.id}`} style={{ color: '#aaa', fontSize: '7px', fontFamily: 'inherit', flex: 1, textDecoration: 'none' }}>{jogador.nickname}</Link>
                      }
                      <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>
                        {Number(jogador.km).toFixed(1)}km
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Ranking Global XP */}
          {ranking.length > 1 && (
            <div className="pixel-box mb-3">
              <div className="flex items-center justify-between px-3 pt-2 pb-1">
                <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>▸ RANKING GLOBAL</span>
                <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>XP</span>
              </div>
              <div className="pb-2">
                {ranking.map((jogador, i) => {
                  const éVocê = jogador.id === perfil.id
                  return (
                    <div key={jogador.id} className="mission-row" style={éVocê ? { background: '#0f1f0f' } : {}}>
                      <span style={{ fontSize: '12px', width: '20px' }}>{medalhas[i] || `${i+1}.`}</span>
                      {éVocê
                        ? <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>{jogador.nickname} ◀</span>
                        : <Link href={`/profile/${jogador.id}`} style={{ color: '#aaa', fontSize: '7px', fontFamily: 'inherit', flex: 1, textDecoration: 'none' }}>{jogador.nickname}</Link>
                      }
                      <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>
                        {jogador.xp} XP
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

        </div>{/* fim coluna direita */}

      </div>{/* fim grid 2-col */}
    </div>{/* fim max-w-2xl */}

      <ToastContainer toasts={toasts} />

      {mostrarResumoSemanal && !mostrarOnboarding && !mostrarAlertaTaunt && (
        <WeeklySummary
          km={resumoKm}
          pedais={resumoPedais}
          onClose={() => {
            localStorage.setItem('rwl_weekly_recap', getWeekKey())
            setMostrarResumoSemanal(false)
          }}
        />
      )}

      {mostrarAlertaTaunt && !mostrarOnboarding && (
        <TauntAlert
          taunts={tauntsRecebidos.filter(t => !t.seen)}
          onClose={() => setMostrarAlertaTaunt(false)}
        />
      )}

      {mostrarOnboarding && (
        <Onboarding onClose={() => {
          localStorage.setItem('rwl_onboarding_done', '1')
          setMostrarOnboarding(false)
        }} />
      )}

      {/* ── Nav inferior ───────────────────────────────────────────────── */}
      <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: '#16213e', borderTop: '3px solid #00ff41' }}>
        <Link href="/dashboard" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#00ff41' }}>🏠 HOME</span>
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
