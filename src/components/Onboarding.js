'use client'

import { useState } from 'react'
import Link from 'next/link'

const STEPS = [
  {
    titulo: 'BEM-VINDO!',
    emoji: '⚔',
    cor: '#00ff41',
    linhas: [
      'RIDE WARS LEAGUE É UM RPG',
      'PARA CICLISTAS MTB.',
      'CADA PEDAL VIRA XP.',
      'CADA KM TE DEIXA MAIS FORTE.',
    ],
  },
  {
    titulo: 'GANHE XP',
    emoji: '🏆',
    cor: '#f0c030',
    linhas: [
      'REGISTRE SEUS PEDAIS',
      'E GANHE XP PROPORCIONAL',
      'À DISTÂNCIA.',
      'MANTENHA UMA STREAK DIÁRIA',
      'PARA MULTIPLICAR O XP!',
    ],
  },
  {
    titulo: 'BOSS SEMANAL',
    emoji: '👹',
    cor: '#e74c3c',
    linhas: [
      'TODO COMEÇO DE SEMANA',
      'UM NOVO BOSS APARECE.',
      'CAUSE DANO PEDALANDO.',
      'DERROTE-O PARA GANHAR',
      'XP EXTRA!',
    ],
  },
  {
    titulo: 'GRUPOS',
    emoji: '👥',
    cor: '#9b59b6',
    linhas: [
      'ENTRE OU CRIE UM GRUPO.',
      'CRIE DESAFIOS DE KM',
      'OU ELEVAÇÃO.',
      'PROVOQUE SEUS AMIGOS',
      'E DISPUTE O RANKING!',
    ],
  },
]

export default function Onboarding({ onClose }) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]
  const ultimo = step === STEPS.length - 1

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.93)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '16px',
    }}>
      <div className="pixel-box p-5 w-full max-w-xs text-center">

        {/* Barra de progresso */}
        <div className="flex gap-1 justify-center mb-5">
          {STEPS.map((_, i) => (
            <div key={i} style={{
              flex: 1, height: '4px',
              background: i <= step ? current.cor : '#222',
              transition: 'background 0.3s',
              maxWidth: '40px',
            }} />
          ))}
        </div>

        {/* Emoji */}
        <div style={{ fontSize: '42px', marginBottom: '12px', lineHeight: 1 }}>
          {current.emoji}
        </div>

        {/* Título */}
        <h2 style={{ color: current.cor, fontSize: '10px', fontFamily: 'inherit', marginBottom: '14px' }}>
          {current.titulo}
        </h2>

        {/* Linhas de texto */}
        <div style={{ marginBottom: '22px', minHeight: '70px' }}>
          {current.linhas.map((linha, i) => (
            <p key={i} style={{
              color: '#888', fontSize: '6px', fontFamily: 'inherit', lineHeight: '2.2',
            }}>
              {linha}
            </p>
          ))}
        </div>

        {/* Ações */}
        {ultimo ? (
          <div className="flex flex-col gap-2">
            <Link href="/register-ride" onClick={onClose}
              className="pixel-btn text-xs py-3" style={{ display: 'block' }}>
              ▶ REGISTRAR PRIMEIRO PEDAL
            </Link>
            <button onClick={onClose}
              style={{ background: 'transparent', border: 'none', color: '#333',
                fontSize: '6px', fontFamily: 'inherit', cursor: 'pointer', padding: '8px' }}>
              EXPLORAR O JOGO
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <button onClick={onClose}
              style={{ background: 'transparent', border: '1px solid #222', color: '#333',
                fontSize: '6px', fontFamily: 'inherit', padding: '10px', cursor: 'pointer', flex: 1 }}>
              PULAR
            </button>
            <button onClick={() => setStep(s => s + 1)}
              className="pixel-btn flex-1 text-xs py-2">
              PRÓXIMO →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
