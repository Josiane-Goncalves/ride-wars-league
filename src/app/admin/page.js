'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

export default function AdminPage() {
  const [autorizado, setAutorizado] = useState(null)
  const [usuarios, setUsuarios]     = useState([])
  const [carregando, setCarregando] = useState(true)
  const [confirmando, setConfirmando] = useState(null)
  const [deletando, setDeletando]   = useState(null)
  const [msg, setMsg]               = useState('')
  const [tokenAtual, setTokenAtual] = useState(null)

  const supabase = createClient()

  useEffect(() => { iniciar() }, [])

  async function iniciar() {
    try {
      const { data } = await supabase.auth.getSession()
      const token = data?.session?.access_token
      if (!token) {
        setAutorizado(false)
        setCarregando(false)
        return
      }
      setTokenAtual(token)
      await carregarUsuarios(token)
    } catch {
      setAutorizado(false)
      setCarregando(false)
    }
  }

  async function carregarUsuarios(token) {
    setCarregando(true)
    try {
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` },
      })
      if (res.status === 401) {
        setAutorizado(false)
        setCarregando(false)
        return
      }
      const json = await res.json()
      if (json.error || !json.users) {
        setAutorizado(false)
        setCarregando(false)
        return
      }
      setAutorizado(true)
      setUsuarios(json.users.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)))
    } catch {
      setAutorizado(false)
    } finally {
      setCarregando(false)
    }
  }

  async function deletarUsuario(userId) {
    if (confirmando !== userId) {
      setConfirmando(userId)
      return
    }
    setDeletando(userId)
    setConfirmando(null)
    const res = await fetch('/api/admin/delete-user', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${tokenAtual}`,
      },
      body: JSON.stringify({ userId }),
    })
    if (res.ok) {
      setMsg('USUÁRIO REMOVIDO.')
      setUsuarios(prev => prev.filter(u => u.id !== userId))
    } else {
      const { error } = await res.json()
      setMsg(`ERRO: ${error}`)
    }
    setDeletando(null)
    setTimeout(() => setMsg(''), 4000)
  }

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  if (!autorizado) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="pixel-box p-6 text-center max-w-xs">
          <p className="text-xs mb-2" style={{ color: '#e74c3c' }}>☠ ACESSO RESTRITO</p>
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '16px' }}>
            ÁREA EXCLUSIVA DO ADMINISTRADOR
          </p>
          <Link href="/dashboard" className="pixel-btn text-xs py-2 px-4">← VOLTAR</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-10 p-3">
    <div className="max-w-lg mx-auto">

      <div className="flex items-center gap-3 mb-4">
        <Link href="/dashboard" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>ZAPHYX LABS</p>
          <h1 className="text-xs mt-1" style={{ color: '#f0c030' }}>PAINEL ADMIN</h1>
        </div>
        <button onClick={() => carregarUsuarios(tokenAtual)}
          className="pixel-btn px-2 py-1 ml-auto" style={{ fontSize: '7px' }}>
          ↺
        </button>
      </div>

      {msg && (
        <p className="text-xs mb-3 p-2" style={{
          color: msg.startsWith('ERRO') ? '#e74c3c' : '#00ff41',
          border: `2px solid ${msg.startsWith('ERRO') ? '#e74c3c' : '#00ff41'}`,
        }}>
          {msg}
        </p>
      )}

      <div className="pixel-box mb-3 p-3">
        <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
          {usuarios.length} USUÁRIO{usuarios.length !== 1 ? 'S' : ''} CADASTRADO{usuarios.length !== 1 ? 'S' : ''}
        </p>
      </div>

      {usuarios.map(u => (
        <div key={u.id} className="pixel-box mb-2 p-3 flex items-center gap-3">
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              color: u.nickname ? '#00ff41' : '#555',
              fontSize: '7px', fontFamily: 'inherit',
            }}>
              {u.nickname || '(sem perfil)'}
            </p>
            <p style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit', marginTop: '3px' }}>
              {u.email}
            </p>
            <p style={{ color: '#333', fontSize: '5px', fontFamily: 'inherit', marginTop: '2px' }}>
              {new Date(u.created_at).toLocaleDateString('pt-BR')} · {u.xp} XP
            </p>
          </div>

          {confirmando === u.id ? (
            <div className="flex gap-1">
              <button onClick={() => setConfirmando(null)}
                style={{ fontSize: '6px', fontFamily: 'inherit', padding: '5px 8px',
                  background: 'transparent', border: '1px solid #555', color: '#555', cursor: 'pointer' }}>
                NÃO
              </button>
              <button onClick={() => deletarUsuario(u.id)} disabled={deletando === u.id}
                style={{ fontSize: '6px', fontFamily: 'inherit', padding: '5px 8px',
                  background: '#e74c3c', border: 'none', color: '#fff', cursor: 'pointer' }}>
                SIM
              </button>
            </div>
          ) : (
            <button
              onClick={() => deletarUsuario(u.id)}
              disabled={deletando === u.id}
              style={{ fontSize: '6px', fontFamily: 'inherit', padding: '5px 8px',
                background: 'transparent', border: '1px solid #2a1a1a', color: '#333',
                cursor: 'pointer', whiteSpace: 'nowrap' }}>
              {deletando === u.id ? '...' : 'DELETAR'}
            </button>
          )}
        </div>
      ))}

    </div>
    </div>
  )
}
