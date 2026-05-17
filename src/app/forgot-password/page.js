'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

export default function ForgotPassword() {
  const [email, setEmail]         = useState('')
  const [enviado, setEnviado]     = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro]           = useState('')

  const supabase = createClient()

  async function handleEnviar(e) {
    e.preventDefault()
    setCarregando(true)
    setErro('')

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    })

    if (error) {
      setErro('Não foi possível enviar. Verifique o endereço.')
      setCarregando(false)
      return
    }

    setEnviado(true)
    setCarregando(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">

      <div className="text-center mb-8">
        <h1 className="text-xl mb-1" style={{ color: '#00ff41', textShadow: '3px 3px 0 #005500' }}>RIDE WARS</h1>
        <h2 className="text-sm" style={{ color: '#f0c030', textShadow: '2px 2px 0 #886600' }}>LEAGUE</h2>
      </div>

      <div className="w-full max-w-sm pixel-box p-6">
        <p className="text-xs mb-6" style={{ color: '#9b59b6' }}>RECUPERAR SENHA</p>

        {enviado ? (
          <div>
            <p className="text-xs mb-4 p-3" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>
              ✓ E-MAIL ENVIADO!
            </p>
            <p style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit', marginBottom: '20px', lineHeight: '2.2' }}>
              VERIFIQUE SUA CAIXA DE ENTRADA E CLIQUE NO LINK PARA REDEFINIR SUA SENHA.
            </p>
            <Link href="/" className="pixel-btn text-xs py-3" style={{ display: 'block' }}>
              ← VOLTAR AO LOGIN
            </Link>
          </div>
        ) : (
          <form onSubmit={handleEnviar} className="flex flex-col gap-4">
            {erro && (
              <p className="text-xs p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
            )}
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>SEU E-MAIL</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                required className="pixel-input" placeholder="seu@email.com"
              />
            </div>
            <button type="submit" disabled={carregando} className="pixel-btn mt-2">
              {carregando ? 'ENVIANDO...' : '▶ ENVIAR LINK'}
            </button>
            <Link href="/"
              style={{ color: '#333', fontSize: '7px', fontFamily: 'inherit', textAlign: 'center', display: 'block', marginTop: '4px' }}>
              VOLTAR AO LOGIN
            </Link>
          </form>
        )}
      </div>

      <p className="mt-6 text-xs blink" style={{ color: '#333' }}>INSERT COIN TO CONTINUE</p>
    </div>
  )
}
