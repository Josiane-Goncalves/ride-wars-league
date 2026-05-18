'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { calcularNivel } from '@/lib/xp'
import { MENSAGENS_PROVOCACAO } from '@/lib/taunts'
import Avatar from '@/components/Avatar'

export default function GroupDetail() {
  const { id }                    = useParams()
  const [perfil, setPerfil]       = useState(null)
  const [grupo, setGrupo]         = useState(null)
  const [membros, setMembros]     = useState([])
  const [desafios, setDesafios]   = useState([])
  const [carregando, setCarregando] = useState(true)

  // Criar desafio
  const [criandoDesafio, setCriandoDesafio] = useState(false)
  const [tituloDesafio, setTituloDesafio]   = useState('')
  const [metaKm, setMetaKm]               = useState('')
  const [tipoDesafio, setTipoDesafio]      = useState('volume')
  const [dataInicio, setDataInicio]        = useState(() => new Date().toISOString().split('T')[0])
  const [dataFim, setDataFim]              = useState('')
  const [salvandoDesafio, setSalvandoDesafio] = useState(false)

  const [rankingSemana, setRankingSemana] = useState([])
  const [feedAtividade, setFeedAtividade] = useState([])
  const [copiado, setCopiado]           = useState(false)
  const [erro, setErro]                 = useState('')
  const [sucesso, setSucesso]           = useState('')
  const [provocandoMembro, setProvocandoMembro] = useState(null)
  const [enviandoTaunt, setEnviandoTaunt]       = useState(false)
  const [confirmandoSaida, setConfirmandoSaida] = useState(false)
  const [saindo, setSaindo]                     = useState(false)
  const [confirmandoExpulsao, setConfirmandoExpulsao] = useState(null) // { id, nickname }
  const [expulsando, setExpulsando]             = useState(false)
  const [encerrando, setEncerrando]             = useState(null) // challenge id

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [id])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const [{ data: p }, { data: g }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('groups').select('*').eq('id', id).single(),
    ])

    if (!p || !g) { router.push('/groups'); return }
    setPerfil(p)
    setGrupo(g)

    // Membros com perfil
    const { data: membrosData } = await supabase
      .from('group_members')
      .select('user_id, profiles(id, nickname, xp, streak_days, avatar_id)')
      .eq('group_id', id)

    const listaMembros = (membrosData || [])
      .map(m => m.profiles)
      .filter(Boolean)
      .sort((a, b) => b.xp - a.xp)

    setMembros(listaMembros)

    // Desafios do grupo com participantes
    const { data: desafiosData } = await supabase
      .from('challenges')
      .select('*, challenge_participants(user_id, total_value, profiles(nickname))')
      .eq('group_id', id)
      .order('created_at', { ascending: false })

    setDesafios(desafiosData || [])

    // Ranking semanal por km dos membros do grupo
    const inicioSemana = new Date()
    inicioSemana.setDate(inicioSemana.getDate() - inicioSemana.getDay())
    inicioSemana.setHours(0, 0, 0, 0)
    const dataSemana = inicioSemana.toISOString().split('T')[0]

    const { data: ridesSemanais } = await supabase
      .from('rides')
      .select('user_id, km')
      .gte('ride_date', dataSemana)

    const memberIdSet = new Set(listaMembros.map(m => m.id))
    const kmMap = {}
    for (const r of (ridesSemanais || [])) {
      if (memberIdSet.has(r.user_id)) {
        kmMap[r.user_id] = (kmMap[r.user_id] || 0) + Number(r.km)
      }
    }
    const semanaOrdenado = listaMembros
      .map(m => ({ ...m, kmSemana: kmMap[m.id] || 0 }))
      .sort((a, b) => b.kmSemana - a.kmSemana)

    setRankingSemana(semanaOrdenado)

    // Feed: últimos 10 pedais dos membros
    const { data: feedData } = await supabase
      .from('rides')
      .select('user_id, km, xp_earned, ride_date, profiles!rides_user_id_fkey(nickname)')
      .order('ride_date', { ascending: false })
      .limit(60)

    const feed = (feedData || [])
      .filter(r => memberIdSet.has(r.user_id))
      .slice(0, 10)
    setFeedAtividade(feed)
    setCarregando(false)
  }

  async function copiarCodigo() {
    if (grupo?.invite_code) {
      await navigator.clipboard.writeText(grupo.invite_code)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  async function criarDesafio(e) {
    e.preventDefault()
    setSalvandoDesafio(true)
    setErro('')

    if (!tituloDesafio.trim() || !metaKm || !dataFim) {
      setErro('Preencha todos os campos obrigatórios.')
      setSalvandoDesafio(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    const { data: novoDesafio, error } = await supabase.from('challenges').insert({
      group_id:     id,
      title:        tituloDesafio.trim(),
      type:         tipoDesafio,
      start_date:   dataInicio,
      end_date:     dataFim,
      target_value: Number(metaKm),
      created_by:   user.id,
    }).select().single()

    if (error || !novoDesafio) {
      setErro('Erro ao criar desafio.')
      setSalvandoDesafio(false)
      return
    }

    // Inscreve todos os membros automaticamente
    const inserts = membros.map(m => ({
      challenge_id: novoDesafio.id,
      user_id:      m.id,
      total_value:  0,
    }))
    await supabase.from('challenge_participants').insert(inserts)

    setSucesso('DESAFIO CRIADO!')
    setTituloDesafio('')
    setMetaKm('')
    setDataFim('')
    setCriandoDesafio(false)
    setSalvandoDesafio(false)
    await carregar()
  }

  async function sairDoGrupo() {
    setSaindo(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('group_members').delete()
      .eq('group_id', id).eq('user_id', user.id)
    router.push('/groups')
  }

  async function enviarProvocacao(messageKey) {
    if (!provocandoMembro || enviandoTaunt) return
    setEnviandoTaunt(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('taunts').insert({
      from_user_id: user.id,
      to_user_id:   provocandoMembro.id,
      group_id:     id,
      message_key:  messageKey,
    })
    setProvocandoMembro(null)
    setEnviandoTaunt(false)
    setSucesso(`PROVOCAÇÃO ENVIADA PARA ${provocandoMembro.nickname.toUpperCase()}!`)
    setTimeout(() => setSucesso(''), 3000)
  }

  async function expulsarMembro(userId) {
    setExpulsando(true)
    await supabase.from('group_members').delete()
      .eq('group_id', id).eq('user_id', userId)
    setConfirmandoExpulsao(null)
    setExpulsando(false)
    setSucesso('MEMBRO EXPULSO.')
    setTimeout(() => setSucesso(''), 3000)
    await carregar()
  }

  async function encerrarDesafio(challengeId) {
    const ontem = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    await supabase.from('challenges').update({ end_date: ontem }).eq('id', challengeId)
    setEncerrando(null)
    setSucesso('DESAFIO ENCERRADO.')
    setTimeout(() => setSucesso(''), 3000)
    await carregar()
  }

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  const hoje = new Date().toISOString().split('T')[0]
  const desafiosAtivos    = desafios.filter(d => d.end_date >= hoje)
  const desafiosEncerrados = desafios.filter(d => d.end_date < hoje)
  const medalhas = ['🥇', '🥈', '🥉']
  const isAdmin = grupo.created_by === perfil.id

  return (
    <div className="min-h-screen pb-20 p-3">
    <div className="max-w-sm mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/groups" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div className="flex-1">
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>GRUPO</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>{grupo.name.toUpperCase()}</h1>
        </div>
      </div>

      {/* Código de convite */}
      <div className="pixel-box-gold p-3 mb-3 flex justify-between items-center">
        <div>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '4px' }}>CÓDIGO DE CONVITE</p>
          <p style={{ color: '#f0c030', fontSize: '14px', fontFamily: 'inherit', letterSpacing: '4px' }}>
            {grupo.invite_code}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={copiarCodigo} className="pixel-btn text-xs px-3 py-2" style={{ fontSize: '7px' }}>
            {copiado ? '✓' : 'COPIAR'}
          </button>
          <button
            onClick={() => {
              const url = `${window.location.origin}/join/${grupo.invite_code}`
              const texto = `⚔ Entre no meu grupo no Ride Wars League!\n${grupo.name}\n${url}`
              window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank')
            }}
            style={{ background: '#25d366', border: 'none', color: '#fff',
              fontSize: '12px', padding: '6px 10px', cursor: 'pointer' }}
            title="Compartilhar link no WhatsApp">
            📱
          </button>
        </div>
      </div>

      {/* Feedbacks */}
      {erro && (
        <p className="text-xs mb-3 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
      )}
      {sucesso && (
        <p className="text-xs mb-3 p-2" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>✓ {sucesso}</p>
      )}

      {/* Ranking dos membros */}
      <div className="pixel-box mb-3">
        <div className="flex items-center justify-between px-3 pt-2 pb-1">
          <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ RANKING DO GRUPO</span>
          <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>{membros.length} MEMBROS</span>
        </div>
        {membros.map((membro, i) => {
          const éVocê = membro.id === perfil.id
          const nivel = calcularNivel(membro.xp)
          return (
            <div key={membro.id} className="mission-row" style={éVocê ? { background: '#0f1f0f' } : {}}>
              <span style={{ fontSize: '12px', width: '24px' }}>{medalhas[i] || `${i+1}.`}</span>
              <Avatar avatarId={membro.avatar_id || 'corvo'} size={0.5} />
              <div style={{ flex: 1, marginLeft: '4px' }}>
                <p style={{ color: éVocê ? '#00ff41' : '#aaa', fontSize: '7px', fontFamily: 'inherit' }}>
                  {membro.nickname}{éVocê ? ' ◀' : ''}
                </p>
                <p style={{ color: '#555', fontSize: '5px', fontFamily: 'inherit', marginTop: '2px' }}>
                  LVL {nivel.nivel} · {membro.streak_days}🔥
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>
                  {membro.xp} XP
                </span>
                {!éVocê && (
                  <button
                    onClick={() => setProvocandoMembro({ id: membro.id, nickname: membro.nickname })}
                    style={{ background: 'transparent', border: '1px solid #333', color: '#555',
                      fontSize: '6px', fontFamily: 'inherit', padding: '2px 5px', cursor: 'pointer' }}
                  >⚔</button>
                )}
                {isAdmin && !éVocê && (
                  <button
                    onClick={() => setConfirmandoExpulsao({ id: membro.id, nickname: membro.nickname })}
                    style={{ background: 'transparent', border: '1px solid #e74c3c', color: '#e74c3c',
                      fontSize: '6px', fontFamily: 'inherit', padding: '2px 5px', cursor: 'pointer' }}
                    title="Expulsar membro"
                  >🗑</button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal de provocação */}
      {provocandoMembro && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, padding: '16px',
        }}>
          <div className="pixel-box p-4 w-full max-w-xs">
            <p style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit', marginBottom: '4px' }}>
              ⚔ PROVOCAR
            </p>
            <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '12px' }}>
              → {provocandoMembro.nickname.toUpperCase()}
            </p>
            <div className="flex flex-col gap-2">
              {MENSAGENS_PROVOCACAO.map(msg => (
                <button key={msg.id} onClick={() => enviarProvocacao(msg.id)} disabled={enviandoTaunt}
                  style={{ background: '#0f0f0f', border: '2px solid #333', color: '#00ff41',
                    fontSize: '6px', fontFamily: 'inherit', padding: '8px', textAlign: 'left', cursor: 'pointer' }}>
                  {msg.texto}
                </button>
              ))}
            </div>
            <button onClick={() => setProvocandoMembro(null)}
              className="pixel-btn pixel-btn-red text-xs py-2 mt-3 w-full">CANCELAR</button>
          </div>
        </div>
      )}

      {/* Modal: confirmar expulsão */}
      {confirmandoExpulsao && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1001, padding: '16px',
        }}>
          <div className="pixel-box p-4 w-full max-w-xs text-center">
            <p style={{ color: '#e74c3c', fontSize: '7px', fontFamily: 'inherit', marginBottom: '8px' }}>
              ⚠ EXPULSAR MEMBRO?
            </p>
            <p style={{ color: '#aaa', fontSize: '7px', fontFamily: 'inherit', marginBottom: '16px' }}>
              {confirmandoExpulsao.nickname.toUpperCase()}
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmandoExpulsao(null)}
                className="pixel-btn flex-1 text-xs py-2">CANCELAR</button>
              <button onClick={() => expulsarMembro(confirmandoExpulsao.id)} disabled={expulsando}
                className="pixel-btn pixel-btn-red flex-1 text-xs py-2">
                {expulsando ? '...' : 'EXPULSAR'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ranking semanal do grupo */}
      {rankingSemana.some(m => m.kmSemana > 0) && (
        <div className="pixel-box mb-3">
          <div className="flex items-center justify-between px-3 pt-2 pb-1">
            <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ RANKING SEMANAL</span>
            <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>KM / SEMANA</span>
          </div>
          {rankingSemana.map((membro, i) => {
            const éVocê = membro.id === perfil.id
            return (
              <div key={membro.id} className="mission-row" style={éVocê ? { background: '#0f1f0f' } : {}}>
                <span style={{ fontSize: '12px', width: '24px' }}>{medalhas[i] || `${i+1}.`}</span>
                <span style={{ color: éVocê ? '#00ff41' : '#aaa', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>
                  {membro.nickname}{éVocê ? ' ◀' : ''}
                </span>
                <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>
                  {Number(membro.kmSemana).toFixed(1)} km
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Botão criar desafio */}
      {!criandoDesafio && (
        <button
          onClick={() => { setCriandoDesafio(true); setErro(''); setSucesso('') }}
          className="pixel-btn pixel-btn-purple text-xs py-3 w-full mb-3"
        >
          ⚔ CRIAR DESAFIO
        </button>
      )}

      {/* Formulário: criar desafio */}
      {criandoDesafio && (
        <form onSubmit={criarDesafio} className="pixel-box-purple p-3 mb-3 flex flex-col gap-3">
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>▸ NOVO DESAFIO</p>

          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>NOME DO DESAFIO</label>
            <input type="text" value={tituloDesafio} onChange={e => setTituloDesafio(e.target.value)}
              required maxLength={40} className="pixel-input" placeholder="Desafio Semanal" />
          </div>

          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>TIPO</label>
            <div className="flex gap-2">
              {[
                { valor: 'volume',    label: '🚴 KM'        },
                { valor: 'elevation', label: '⛰ ELEVAÇÃO'  },
              ].map(({ valor, label }) => (
                <button key={valor} type="button" onClick={() => setTipoDesafio(valor)}
                  style={{ flex: 1, padding: '7px 4px', fontFamily: 'inherit', fontSize: '7px', cursor: 'pointer',
                    background: tipoDesafio === valor ? '#9b59b6' : '#16213e', color: '#fff',
                    border: `3px solid ${tipoDesafio === valor ? '#9b59b6' : '#333'}` }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>
              META ({tipoDesafio === 'elevation' ? 'METROS' : 'KM'})
            </label>
            <input type="number" value={metaKm} onChange={e => setMetaKm(e.target.value)}
              required min="1" max="999999" step="1" className="pixel-input"
              placeholder={tipoDesafio === 'elevation' ? '1000' : '100'} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>INÍCIO</label>
              <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)}
                required className="pixel-input" style={{ colorScheme: 'dark' }} />
            </div>
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>FIM</label>
              <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)}
                required className="pixel-input" style={{ colorScheme: 'dark' }} />
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => setCriandoDesafio(false)}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-2">CANCELAR</button>
            <button type="submit" disabled={salvandoDesafio}
              className="pixel-btn flex-1 text-xs py-2">
              {salvandoDesafio ? 'CRIANDO...' : 'CRIAR'}
            </button>
          </div>
        </form>
      )}

      {/* Desafios ativos */}
      {desafiosAtivos.length > 0 && (
        <div className="pixel-box mb-3">
          <div className="px-3 pt-2 pb-1">
            <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ DESAFIOS ATIVOS</span>
          </div>
          {desafiosAtivos.map(d => {
            const isElev = d.type === 'elevation'
            const unidade = isElev ? 'm' : 'km'
            const total = (d.challenge_participants || []).reduce((a, p) => a + Number(p.total_value || 0), 0)
            const progresso = Math.min((total / Number(d.target_value)) * 100, 100)
            return (
              <div key={d.id} className="mission-row" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '6px' }}>
                <div className="flex justify-between w-full items-start">
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#f0c030', fontSize: '7px', fontFamily: 'inherit' }}>{d.title.toUpperCase()}</span>
                    {isElev && (
                      <span style={{ color: '#9b59b6', fontSize: '5px', fontFamily: 'inherit',
                        border: '1px solid #9b59b6', padding: '1px 3px' }}>⛰ ELEV</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                      ATÉ {d.end_date}
                    </span>
                    {isAdmin && encerrando !== d.id && (
                      <button onClick={() => setEncerrando(d.id)}
                        style={{ background: 'transparent', border: '1px solid #e74c3c', color: '#e74c3c',
                          fontSize: '5px', fontFamily: 'inherit', padding: '2px 4px', cursor: 'pointer' }}>
                        ENCERRAR
                      </button>
                    )}
                    {isAdmin && encerrando === d.id && (
                      <div className="flex gap-1">
                        <button onClick={() => setEncerrando(null)}
                          style={{ background: 'transparent', border: '1px solid #555', color: '#555',
                            fontSize: '5px', fontFamily: 'inherit', padding: '2px 4px', cursor: 'pointer' }}>
                          NÃO
                        </button>
                        <button onClick={() => encerrarDesafio(d.id)}
                          style={{ background: '#e74c3c', border: 'none', color: '#fff',
                            fontSize: '5px', fontFamily: 'inherit', padding: '2px 4px', cursor: 'pointer' }}>
                          SIM
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full">
                  <div className="mini-bar-container" style={{ flex: 1 }}>
                    <div className="mini-bar-fill-green" style={{ width: `${progresso}%` }} />
                  </div>
                  <span style={{ color: '#00ff41', fontSize: '6px', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                    {isElev ? total.toFixed(0) : total.toFixed(1)}/{d.target_value}{unidade}
                  </span>
                </div>
                {/* Top 3 do desafio */}
                {(d.challenge_participants || [])
                  .sort((a, b) => Number(b.total_value) - Number(a.total_value))
                  .slice(0, 3)
                  .map((p, i) => (
                    <div key={p.user_id} className="flex items-center gap-2">
                      <span style={{ fontSize: '10px' }}>{medalhas[i] || `${i+1}.`}</span>
                      <span style={{
                        color: p.user_id === perfil.id ? '#00ff41' : '#aaa',
                        fontSize: '6px', fontFamily: 'inherit'
                      }}>
                        {p.profiles?.nickname || '...'} — {isElev ? Number(p.total_value).toFixed(0) : Number(p.total_value).toFixed(1)}{unidade}
                      </span>
                    </div>
                  ))}
              </div>
            )
          })}
        </div>
      )}

      {/* Desafios encerrados */}
      {desafiosEncerrados.length > 0 && (
        <div className="pixel-box mb-3">
          <div className="px-3 pt-2 pb-1">
            <span style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit' }}>▸ ENCERRADOS</span>
          </div>
          {desafiosEncerrados.slice(0, 3).map(d => {
            const isElev = d.type === 'elevation'
            const total = (d.challenge_participants || []).reduce((a, p) => a + Number(p.total_value || 0), 0)
            return (
              <div key={d.id} className="mission-row">
                <span style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit', flex: 1 }}>
                  {d.title.toUpperCase()}
                </span>
                <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                  {isElev ? total.toFixed(0) : total.toFixed(1)}{isElev ? 'm' : 'km'}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {desafios.length === 0 && !criandoDesafio && (
        <div className="pixel-box p-3 text-center">
          <p style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit' }}>SEM DESAFIOS AINDA</p>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '6px' }}>
            CRIE O PRIMEIRO DESAFIO DO GRUPO!
          </p>
        </div>
      )}

      {/* Feed de atividade */}
      {feedAtividade.length > 0 && (
        <div className="pixel-box mb-3">
          <div className="px-3 pt-2 pb-1">
            <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>▸ ATIVIDADE RECENTE</span>
          </div>
          {feedAtividade.map((r, i) => {
            const éVocê = r.user_id === perfil.id
            const hoje = new Date().toISOString().split('T')[0]
            const ontem = new Date(Date.now() - 86400000).toISOString().split('T')[0]
            const quando = r.ride_date === hoje ? 'HOJE' : r.ride_date === ontem ? 'ONTEM' : r.ride_date
            return (
              <div key={i} className="mission-row">
                <span style={{ fontSize: '10px', width: '16px', textAlign: 'center' }}>🚴</span>
                <div style={{ flex: 1 }}>
                  <span style={{ color: éVocê ? '#00ff41' : '#aaa', fontSize: '7px', fontFamily: 'inherit' }}>
                    {r.profiles?.nickname || '???'}
                  </span>
                  <span style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit', marginLeft: '6px' }}>
                    {quando}
                  </span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit' }}>
                    {Number(r.km).toFixed(1)}km
                  </span>
                  <span style={{ color: '#f0c030', fontSize: '6px', fontFamily: 'inherit', marginLeft: '6px' }}>
                    +{r.xp_earned}xp
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Sair do grupo */}
      <div style={{ marginTop: '8px', paddingTop: '12px', borderTop: '1px solid #1a2a40' }}>
        {!confirmandoSaida ? (
          <button onClick={() => setConfirmandoSaida(true)}
            style={{ background: 'transparent', border: '1px solid #333', color: '#555',
              fontSize: '6px', fontFamily: 'inherit', padding: '8px 12px', cursor: 'pointer', width: '100%' }}>
            SAIR DO GRUPO
          </button>
        ) : (
          <div className="flex gap-3">
            <button onClick={() => setConfirmandoSaida(false)}
              style={{ flex: 1, background: 'transparent', border: '2px solid #555', color: '#555',
                fontSize: '7px', fontFamily: 'inherit', padding: '10px', cursor: 'pointer' }}>
              CANCELAR
            </button>
            <button onClick={sairDoGrupo} disabled={saindo}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-2">
              {saindo ? '...' : 'CONFIRMAR SAÍDA'}
            </button>
          </div>
        )}
      </div>

    </div>{/* fim max-w-sm */}

      <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: '#16213e', borderTop: '3px solid #00ff41' }}>
        <Link href="/dashboard" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#555' }}>🏠 HOME</span>
        </Link>
        <Link href="/groups" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#00ff41' }}>⚔ GRUPOS</span>
        </Link>
        <Link href="/profile" className="flex-1 text-center py-3">
          <span className="text-xs" style={{ color: '#555' }}>👤 PERFIL</span>
        </Link>
      </nav>
    </div>
  )
}
