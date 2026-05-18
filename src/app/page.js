'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

function AuthPageContent() {
  const [modo, setModo] = useState('entrar')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [apelido, setApelido] = useState('')
  const [avatarGenero, setAvatarGenero] = useState('female')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [mensagem, setMensagem] = useState('')
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    if (searchParams.get('error') === 'auth') {
      setErro('Link de confirmação inválido ou expirado. Tente criar a conta novamente.')
    }
  }, [])

  function trocarModo(novoModo) {
    setModo(novoModo)
    setErro('')
    setMensagem('')
  }

  async function handleEntrar(e) {
    e.preventDefault()
    setCarregando(true)
    setErro('')

    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })

    if (error) {
      setErro('Email ou senha incorretos.')
    } else {
      const joinCode = searchParams.get('join')
      router.push(joinCode ? `/join/${joinCode}` : '/dashboard')
    }
    setCarregando(false)
  }

  async function handleCadastrar(e) {
    e.preventDefault()
    setCarregando(true)
    setErro('')

    if (!apelido.trim()) {
      setErro('Apelido é obrigatório.')
      setCarregando(false)
      return
    }

    // Guarda apelido e avatar no localStorage para usar após confirmação do email
    localStorage.setItem('rwl_pending_nickname', apelido.trim())
    localStorage.setItem('rwl_pending_avatar', avatarGenero)

    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setErro('Erro ao cadastrar. Tente outro email.')
      setCarregando(false)
      return
    }

    setMensagem('Conta criada! Verifique seu email e clique no link de confirmação.')
    setCarregando(false)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-start pt-8 pb-10 p-4">

      {/* Logo */}
      <div className="text-center mb-6">
        <h1 className="text-xl mb-1" style={{ color: '#00ff41', textShadow: '3px 3px 0 #005500' }}>
          RIDE WARS
        </h1>
        <h2 className="text-sm" style={{ color: '#f0c030', textShadow: '2px 2px 0 #886600' }}>
          LEAGUE
        </h2>
        <p className="mt-3 text-xs" style={{ color: '#9b59b6' }}>⚔ ZAPHYX LABS ⚔</p>
        <p className="mt-2" style={{ color: '#444', fontSize: '7px', fontFamily: 'inherit', letterSpacing: '1px' }}>
          RPG 8-BIT PARA CICLISTAS MTB
        </p>
      </div>

      {/* Feature highlights */}
      <div className="grid grid-cols-3 gap-2 mb-6 w-full max-w-sm">
        {[
          { emoji: '⚔', titulo: 'BOSSES', desc: 'DERROTE BOSSES SEMANAIS PEDALANDO' },
          { emoji: '🏆', titulo: 'XP & NÍVEL', desc: 'SUBA DE NÍVEL A CADA KM' },
          { emoji: '👥', titulo: 'GRUPOS', desc: 'DESAFIE AMIGOS EM TEMPO REAL' },
        ].map(({ emoji, titulo, desc }) => (
          <div key={titulo} className="pixel-box p-2 text-center">
            <div style={{ fontSize: '22px', marginBottom: '5px', lineHeight: 1 }}>{emoji}</div>
            <div style={{ color: '#00ff41', fontSize: '5px', fontFamily: 'inherit', marginBottom: '4px', lineHeight: 1.5 }}>{titulo}</div>
            <div style={{ color: '#333', fontSize: '4px', fontFamily: 'inherit', lineHeight: 1.6 }}>{desc}</div>
          </div>
        ))}
      </div>

      {/* Card */}
      <div className="w-full max-w-sm pixel-box p-6">

        {/* Tabs */}
        <div className="flex mb-6 gap-2">
          {['entrar', 'cadastrar'].map((m) => (
            <button
              key={m}
              onClick={() => trocarModo(m)}
              style={{
                flex: 1,
                padding: '8px 4px',
                fontSize: '9px',
                fontFamily: 'inherit',
                cursor: 'pointer',
                background: modo === m ? '#00ff41' : '#16213e',
                color: modo === m ? '#000' : '#00ff41',
                border: '3px solid #00ff41',
              }}
            >
              {m === 'entrar' ? 'ENTRAR' : 'CRIAR CONTA'}
            </button>
          ))}
        </div>

        {/* Feedback */}
        {erro && (
          <p className="text-xs mb-4 p-2" style={{ color: '#e74c3c', border: '2px solid #e74c3c' }}>
            ✗ {erro}
          </p>
        )}
        {mensagem && (
          <p className="text-xs mb-4 p-2" style={{ color: '#00ff41', border: '2px solid #00ff41' }}>
            ✓ {mensagem}
          </p>
        )}

        {/* Formulário — Entrar */}
        {modo === 'entrar' && (
          <form onSubmit={handleEntrar} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="pixel-input"
                placeholder="seu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>SENHA</label>
              <input
                type="password"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                className="pixel-input"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={carregando}
              className="pixel-btn mt-2"
            >
              {carregando ? 'CARREGANDO...' : '▶ INICIAR JOGO'}
            </button>
            <Link href="/forgot-password"
              style={{ color: '#333', fontSize: '6px', fontFamily: 'inherit', textAlign: 'center', display: 'block', marginTop: '8px' }}>
              ESQUECI A SENHA
            </Link>
          </form>
        )}

        {/* Formulário — Cadastrar */}
        {modo === 'cadastrar' && (
          <form onSubmit={handleCadastrar} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>APELIDO</label>
              <input
                type="text"
                value={apelido}
                onChange={e => setApelido(e.target.value)}
                required
                maxLength={20}
                className="pixel-input"
                placeholder="SuaRainha"
              />
            </div>
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>EMAIL</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="pixel-input"
                placeholder="seu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>SENHA</label>
              <input
                type="password"
                value={senha}
                onChange={e => setSenha(e.target.value)}
                required
                minLength={6}
                className="pixel-input"
                placeholder="mín. 6 caracteres"
              />
            </div>
            <div>
              <label className="block text-xs mb-2" style={{ color: '#9b59b6' }}>AVATAR</label>
              <div className="flex gap-3">
                {[
                  { valor: 'female', emoji: '🚴‍♀️', label: 'FEM' },
                  { valor: 'male',   emoji: '🚴‍♂️', label: 'MASC' },
                ].map(({ valor, emoji, label }) => (
                  <button
                    key={valor}
                    type="button"
                    onClick={() => setAvatarGenero(valor)}
                    style={{
                      flex: 1,
                      padding: '8px',
                      fontFamily: 'inherit',
                      fontSize: '9px',
                      cursor: 'pointer',
                      background: avatarGenero === valor ? '#9b59b6' : '#16213e',
                      color: '#fff',
                      border: '3px solid #9b59b6',
                    }}
                  >
                    <span style={{ fontSize: '20px', display: 'block', marginBottom: '4px' }}>{emoji}</span>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="submit"
              disabled={carregando}
              className="pixel-btn pixel-btn-purple mt-2"
            >
              {carregando ? 'CARREGANDO...' : '★ CRIAR PERSONAGEM'}
            </button>
          </form>
        )}
      </div>

      <p className="mt-6 text-xs blink" style={{ color: '#333' }}>
        INSERT COIN TO CONTINUE
      </p>
    </div>
  )
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthPageContent />
    </Suspense>
  )
}
