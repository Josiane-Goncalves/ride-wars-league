'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

function gerarCodigo() {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

export default function Groups() {
  const [perfil, setPerfil]       = useState(null)
  const [grupos, setGrupos]       = useState([])
  const [carregando, setCarregando] = useState(true)

  // Criar grupo
  const [criando, setCriando]       = useState(false)
  const [nomeGrupo, setNomeGrupo]   = useState('')
  const [isPublico, setIsPublico]   = useState(false)
  const [salvando, setSalvando]     = useState(false)

  // Entrar em grupo
  const [entrando, setEntrando]   = useState(false)
  const [codigo, setCodigo]       = useState('')
  const [entrando2, setEntrando2] = useState(false)

  const [erro, setErro]             = useState('')
  const [sucesso, setSucesso]       = useState('')
  const [buscaQuery, setBuscaQuery] = useState('')
  const [resultadosBusca, setResultadosBusca] = useState([])
  const [buscando, setBuscando]     = useState(false)

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  async function buscarUsuarios(query) {
    if (!query.trim()) { setResultadosBusca([]); return }
    setBuscando(true)
    const { data } = await supabase
      .from('profiles')
      .select('id, nickname, xp')
      .ilike('nickname', `%${query.trim()}%`)
      .neq('id', perfil?.id || '')
      .limit(5)
    setResultadosBusca(data || [])
    setBuscando(false)
  }

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data: p } = await supabase.from('profiles').select('id, nickname').eq('id', user.id).single()
    if (!p) { router.push('/dashboard'); return }
    setPerfil(p)

    // Busca grupos que o usuário participa
    const { data: membros } = await supabase
      .from('group_members')
      .select('group_id, groups(id, name, invite_code, created_by)')
      .eq('user_id', user.id)

    setGrupos((membros || []).map(m => m.groups).filter(Boolean))
    setCarregando(false)
  }

  async function criarGrupo(e) {
    e.preventDefault()
    setSalvando(true)
    setErro('')

    if (!nomeGrupo.trim()) {
      setErro('Nome do grupo é obrigatório.')
      setSalvando(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    const invite_code = gerarCodigo()

    const { data: novoGrupo, error } = await supabase.from('groups').insert({
      name:       nomeGrupo.trim(),
      created_by: user.id,
      invite_code,
      is_public:  isPublico,
    }).select().single()

    if (error || !novoGrupo) {
      setErro('Erro ao criar grupo.')
      setSalvando(false)
      return
    }

    // Adiciona o criador como membro
    await supabase.from('group_members').insert({
      group_id: novoGrupo.id,
      user_id:  user.id,
    })

    setSucesso(`GRUPO CRIADO! CÓDIGO: ${invite_code}`)
    setNomeGrupo('')
    setCriando(false)
    setSalvando(false)
    await carregar()
  }

  async function entrarGrupo(e) {
    e.preventDefault()
    setEntrando2(true)
    setErro('')

    if (!codigo.trim()) {
      setErro('Digite o código do grupo.')
      setEntrando2(false)
      return
    }

    const { data: grupo } = await supabase
      .from('groups').select('id, name').eq('invite_code', codigo.trim().toUpperCase()).single()

    if (!grupo) {
      setErro('Código inválido ou grupo não encontrado.')
      setEntrando2(false)
      return
    }

    const { data: { user } } = await supabase.auth.getUser()

    // Verifica se já é membro
    const { data: jaEMembro } = await supabase
      .from('group_members')
      .select('group_id')
      .eq('group_id', grupo.id)
      .eq('user_id', user.id)
      .single()

    if (jaEMembro) {
      setErro('Você já está neste grupo.')
      setEntrando2(false)
      return
    }

    const { error } = await supabase.from('group_members').insert({
      group_id: grupo.id,
      user_id:  user.id,
    })

    if (error) {
      setErro('Erro ao entrar no grupo.')
      setEntrando2(false)
      return
    }

    setSucesso(`ENTROU NO GRUPO: ${grupo.name.toUpperCase()}!`)
    setCodigo('')
    setEntrando(false)
    setEntrando2(false)
    await carregar()
  }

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

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>GRUPOS</h1>
        </div>
      </div>

      {/* Feedbacks */}
      {erro && (
        <p className="text-xs mb-3 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
      )}
      {sucesso && (
        <p className="text-xs mb-3 p-2" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>✓ {sucesso}</p>
      )}

      {/* Botões de ação */}
      {!criando && !entrando && (
        <>
          <div className="flex gap-3 mb-2">
            <button onClick={() => { setCriando(true); setEntrando(false); setErro(''); setSucesso('') }}
              className="pixel-btn flex-1 text-xs py-3">
              + CRIAR GRUPO
            </button>
            <button onClick={() => { setEntrando(true); setCriando(false); setErro(''); setSucesso('') }}
              className="pixel-btn pixel-btn-purple flex-1 text-xs py-3">
              ⚔ ENTRAR
            </button>
          </div>
          <Link href="/groups/explore"
            className="pixel-btn text-xs py-2 mb-4"
            style={{ display: 'block', textAlign: 'center', fontSize: '7px', background: 'transparent', border: '2px solid #333', color: '#555' }}>
            🔍 EXPLORAR GRUPOS PÚBLICOS
          </Link>
        </>
      )}

      {/* Formulário: criar grupo */}
      {criando && (
        <form onSubmit={criarGrupo} className="pixel-box p-3 mb-4">
          <p style={{ color: '#00ff41', fontSize: '7px', fontFamily: 'inherit', marginBottom: '10px' }}>
            ▸ NOVO GRUPO
          </p>
          <div className="mb-3">
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>NOME DO GRUPO</label>
            <input type="text" value={nomeGrupo} onChange={e => setNomeGrupo(e.target.value)}
              required maxLength={30} className="pixel-input" placeholder="MTB Raiz" />
          </div>
          <div className="mb-3 flex items-center gap-3">
            <button type="button" onClick={() => setIsPublico(v => !v)}
              style={{
                width: '20px', height: '20px', border: `3px solid ${isPublico ? '#00ff41' : '#333'}`,
                background: isPublico ? '#00ff41' : 'transparent', cursor: 'pointer', flexShrink: 0,
              }} />
            <div>
              <p style={{ color: isPublico ? '#00ff41' : '#555', fontSize: '7px', fontFamily: 'inherit' }}>
                GRUPO PÚBLICO
              </p>
              <p style={{ color: '#333', fontSize: '5px', fontFamily: 'inherit', marginTop: '2px' }}>
                APARECE NA PÁGINA DE EXPLORAÇÃO
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setCriando(false)}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-2">
              CANCELAR
            </button>
            <button type="submit" disabled={salvando} className="pixel-btn flex-1 text-xs py-2">
              {salvando ? 'CRIANDO...' : 'CRIAR'}
            </button>
          </div>
        </form>
      )}

      {/* Formulário: entrar em grupo */}
      {entrando && (
        <form onSubmit={entrarGrupo} className="pixel-box-purple p-3 mb-4">
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit', marginBottom: '10px' }}>
            ▸ ENTRAR POR CÓDIGO
          </p>
          <div className="mb-3">
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>CÓDIGO DO GRUPO</label>
            <input type="text" value={codigo} onChange={e => setCodigo(e.target.value.toUpperCase())}
              required maxLength={6} className="pixel-input" placeholder="ABC123"
              style={{ letterSpacing: '4px', textTransform: 'uppercase' }} />
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setEntrando(false)}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-2">
              CANCELAR
            </button>
            <button type="submit" disabled={entrando2} className="pixel-btn pixel-btn-purple flex-1 text-xs py-2">
              {entrando2 ? 'BUSCANDO...' : 'ENTRAR'}
            </button>
          </div>
        </form>
      )}

      {/* Lista de grupos */}
      {grupos.length === 0 ? (
        <div className="pixel-box p-4 text-center">
          <p style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit', marginBottom: '8px' }}>
            NENHUM GRUPO AINDA
          </p>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
            CRIE OU ENTRE EM UM GRUPO ACIMA
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '4px' }}>
            MEUS GRUPOS ({grupos.length})
          </p>
          {grupos.map(grupo => (
            <Link
              key={grupo.id}
              href={`/groups/${grupo.id}`}
              className="pixel-box p-3 flex justify-between items-center"
              style={{ textDecoration: 'none' }}
            >
              <div>
                <p style={{ color: '#00ff41', fontSize: '8px', fontFamily: 'inherit' }}>{grupo.name.toUpperCase()}</p>
                <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginTop: '3px' }}>
                  CÓDIGO: {grupo.invite_code}
                </p>
              </div>
              <span style={{ color: '#9b59b6', fontSize: '12px' }}>▶</span>
            </Link>
          ))}
        </div>
      )}

      {/* Busca de usuários */}
      <div className="mt-6">
        <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '6px' }}>
          BUSCAR CICLISTAS
        </p>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            value={buscaQuery}
            onChange={e => { setBuscaQuery(e.target.value); buscarUsuarios(e.target.value) }}
            placeholder="APELIDO..."
            className="pixel-input flex-1"
            style={{ fontSize: '7px' }}
          />
          {buscando && <span style={{ color: '#555', fontSize: '7px', alignSelf: 'center' }}>...</span>}
        </div>
        {resultadosBusca.length > 0 && (
          <div className="flex flex-col gap-1">
            {resultadosBusca.map(u => (
              <Link
                key={u.id}
                href={`/profile/${u.id}`}
                className="pixel-box p-2 flex justify-between items-center"
                style={{ textDecoration: 'none' }}
              >
                <p style={{ color: '#aaa', fontSize: '7px', fontFamily: 'inherit' }}>{u.nickname}</p>
                <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>{u.xp} XP</p>
              </Link>
            ))}
          </div>
        )}
        {buscaQuery.trim() && !buscando && resultadosBusca.length === 0 && (
          <p style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit' }}>NENHUM RESULTADO.</p>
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
