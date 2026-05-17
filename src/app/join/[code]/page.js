'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

export default function JoinGroup() {
  const { code }    = useParams()
  const [grupo, setGrupo]   = useState(null)
  const [estado, setEstado] = useState('carregando') // carregando | entrando | naoEncontrado | semLogin
  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { processar() }, [code])

  async function processar() {
    const { data: g } = await supabase
      .from('groups')
      .select('id, name, description')
      .eq('invite_code', code)
      .single()

    if (!g) { setEstado('naoEncontrado'); return }
    setGrupo(g)

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) { setEstado('semLogin'); return }

    // Já é membro?
    const { data: membro } = await supabase
      .from('group_members')
      .select('id')
      .eq('group_id', g.id)
      .eq('user_id', user.id)
      .maybeSingle()

    if (membro) { router.push(`/groups/${g.id}`); return }

    setEstado('entrando')
    await supabase.from('group_members').insert({ group_id: g.id, user_id: user.id })
    router.push(`/groups/${g.id}`)
  }

  if (estado === 'carregando' || estado === 'entrando') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>
          {estado === 'entrando' ? 'ENTRANDO NO GRUPO...' : 'CARREGANDO...'}
        </p>
      </div>
    )
  }

  if (estado === 'naoEncontrado') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="pixel-box p-6 max-w-xs w-full text-center">
          <p style={{ color: '#e74c3c', fontSize: '28px', marginBottom: '12px' }}>✗</p>
          <p className="text-xs mb-4" style={{ color: '#e74c3c' }}>GRUPO NÃO ENCONTRADO</p>
          <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginBottom: '20px', lineHeight: '2' }}>
            O LINK PODE TER EXPIRADO OU ESTAR INCORRETO.
          </p>
          <Link href="/groups" className="pixel-btn text-xs py-3" style={{ display: 'block' }}>
            ← VER MEUS GRUPOS
          </Link>
        </div>
      </div>
    )
  }

  // semLogin
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center mb-6">
        <h1 className="text-xl mb-1" style={{ color: '#00ff41', textShadow: '3px 3px 0 #005500' }}>RIDE WARS</h1>
        <h2 className="text-sm" style={{ color: '#f0c030', textShadow: '2px 2px 0 #886600' }}>LEAGUE</h2>
      </div>

      <div className="pixel-box p-6 max-w-xs w-full text-center">
        <p style={{ color: '#9b59b6', fontSize: '24px', marginBottom: '8px' }}>⚔</p>
        <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginBottom: '8px' }}>CONVITE PARA O GRUPO</p>
        <p className="text-xs mb-1" style={{ color: '#00ff41' }}>
          {grupo?.name.toUpperCase()}
        </p>
        {grupo?.description && (
          <p style={{ color: '#444', fontSize: '6px', fontFamily: 'inherit', marginBottom: '16px', marginTop: '4px' }}>
            {grupo.description}
          </p>
        )}
        <div style={{ borderTop: '1px solid #1a2a40', paddingTop: '16px', marginTop: '8px' }}>
          <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginBottom: '16px', lineHeight: '2' }}>
            FAÇA LOGIN PARA ENTRAR NO GRUPO
          </p>
          <Link href={`/?join=${code}`} className="pixel-btn text-xs py-3" style={{ display: 'block' }}>
            ▶ FAZER LOGIN / CRIAR CONTA
          </Link>
        </div>
      </div>
    </div>
  )
}
