'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

export default function ExploreGroups() {
  const [grupos, setGrupos]       = useState([])
  const [meusIds, setMeusIds]     = useState(new Set())
  const [carregando, setCarregando] = useState(true)
  const [entrando, setEntrando]   = useState(null) // group id
  const [sucesso, setSucesso]     = useState('')
  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const [{ data: publicos }, { data: membros }] = await Promise.all([
      supabase.from('groups').select('id, name, invite_code').eq('is_public', true).order('name'),
      supabase.from('group_members').select('group_id').eq('user_id', user.id),
    ])

    setGrupos(publicos || [])
    setMeusIds(new Set((membros || []).map(m => m.group_id)))
    setCarregando(false)
  }

  async function entrarGrupo(grupo) {
    setEntrando(grupo.id)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('group_members').insert({ group_id: grupo.id, user_id: user.id })
    setSucesso(`ENTROU EM: ${grupo.name.toUpperCase()}!`)
    setMeusIds(s => new Set([...s, grupo.id]))
    setEntrando(null)
    setTimeout(() => router.push(`/groups/${grupo.id}`), 800)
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

      <div className="flex items-center gap-3 mb-4">
        <Link href="/groups" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>GRUPOS PÚBLICOS</h1>
        </div>
      </div>

      {sucesso && (
        <p className="text-xs mb-3 p-2" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>✓ {sucesso}</p>
      )}

      {grupos.length === 0 ? (
        <div className="pixel-box p-4 text-center">
          <p style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit', marginBottom: '8px' }}>
            NENHUM GRUPO PÚBLICO AINDA
          </p>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '16px' }}>
            CRIE UM GRUPO E MARQUE COMO PÚBLICO!
          </p>
          <Link href="/groups" className="pixel-btn text-xs py-2" style={{ display: 'block' }}>
            ← VOLTAR
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '4px' }}>
            {grupos.length} GRUPO{grupos.length !== 1 ? 'S' : ''} ENCONTRADO{grupos.length !== 1 ? 'S' : ''}
          </p>
          {grupos.map(grupo => {
            const jaMembro = meusIds.has(grupo.id)
            return (
              <div key={grupo.id} className="pixel-box p-3 flex justify-between items-center gap-3">
                <div>
                  <p style={{ color: '#00ff41', fontSize: '8px', fontFamily: 'inherit' }}>
                    {grupo.name.toUpperCase()}
                  </p>
                  {jaMembro && (
                    <p style={{ color: '#555', fontSize: '5px', fontFamily: 'inherit', marginTop: '3px' }}>
                      JÁ É MEMBRO
                    </p>
                  )}
                </div>
                {jaMembro ? (
                  <Link href={`/groups/${grupo.id}`}
                    style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit',
                      border: '2px solid #9b59b6', padding: '6px 10px', textDecoration: 'none' }}>
                    VER ▶
                  </Link>
                ) : (
                  <button
                    onClick={() => entrarGrupo(grupo)}
                    disabled={entrando === grupo.id}
                    className="pixel-btn text-xs px-3 py-2" style={{ fontSize: '7px' }}>
                    {entrando === grupo.id ? '...' : 'ENTRAR'}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}

    </div>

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
