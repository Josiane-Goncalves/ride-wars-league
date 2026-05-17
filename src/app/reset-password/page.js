'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'

export default function ResetPassword() {
  const [senha, setSenha]             = useState('')
  const [confirmar, setConfirmar]     = useState('')
  const [carregando, setCarregando]   = useState(false)
  const [verificando, setVerificando] = useState(true)
  const [erro, setErro]               = useState('')
  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) { router.push('/?error=auth'); return }
      setVerificando(false)
    })
  }, [])

  async function handleRedefinir(e) {
    e.preventDefault()
    setErro('')

    if (senha !== confirmar) {
      setErro('As senhas não coincidem.')
      return
    }
    if (senha.length < 6) {
      setErro('A senha precisa ter pelo menos 6 caracteres.')
      return
    }

    setCarregando(true)
    const { error } = await supabase.auth.updateUser({ password: senha })

    if (error) {
      setErro('Erro ao redefinir senha. Solicite um novo link.')
      setCarregando(false)
      return
    }

    router.push('/dashboard')
  }

  if (verificando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">

      <div className="text-center mb-8">
        <h1 className="text-xl mb-1" style={{ color: '#00ff41', textShadow: '3px 3px 0 #005500' }}>RIDE WARS</h1>
        <h2 className="text-sm" style={{ color: '#f0c030', textShadow: '2px 2px 0 #886600' }}>LEAGUE</h2>
      </div>

      <div className="w-full max-w-sm pixel-box p-6">
        <p className="text-xs mb-6" style={{ color: '#9b59b6' }}>NOVA SENHA</p>

        <form onSubmit={handleRedefinir} className="flex flex-col gap-4">
          {erro && (
            <p className="text-xs p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>✗ {erro}</p>
          )}
          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>NOVA SENHA</label>
            <input
              type="password" value={senha} onChange={e => setSenha(e.target.value)}
              required minLength={6} className="pixel-input" placeholder="mín. 6 caracteres"
            />
          </div>
          <div>
            <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>CONFIRMAR SENHA</label>
            <input
              type="password" value={confirmar} onChange={e => setConfirmar(e.target.value)}
              required minLength={6} className="pixel-input" placeholder="repita a senha"
            />
          </div>
          <button type="submit" disabled={carregando} className="pixel-btn mt-2">
            {carregando ? 'SALVANDO...' : '★ REDEFINIR SENHA'}
          </button>
        </form>
      </div>

      <p className="mt-6 text-xs blink" style={{ color: '#333' }}>INSERT COIN TO CONTINUE</p>
    </div>
  )
}
