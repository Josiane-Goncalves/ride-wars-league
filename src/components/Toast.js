'use client'

import { useState, useCallback } from 'react'

const CORES = {
  xp:     { border: '#f0c030', text: '#f0c030' },
  missao: { border: '#9b59b6', text: '#9b59b6' },
  boss:   { border: '#e74c3c', text: '#e74c3c' },
  badge:  { border: '#f0c030', text: '#f0c030' },
  taunt:  { border: '#00ff41', text: '#00ff41' },
}

export function useToasts() {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((mensagem, tipo = 'xp') => {
    const id = Date.now() + Math.random()
    setToasts(t => [...t.slice(-2), { id, mensagem, tipo }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500)
  }, [])

  return { toasts, addToast }
}

export default function ToastContainer({ toasts }) {
  if (!toasts.length) return null

  return (
    <div style={{
      position: 'fixed', bottom: '72px', left: '50%',
      transform: 'translateX(-50%)',
      display: 'flex', flexDirection: 'column', gap: '8px',
      alignItems: 'center', zIndex: 9999,
      pointerEvents: 'none',
    }}>
      {toasts.map(t => {
        const cor = CORES[t.tipo] || CORES.xp
        return (
          <div key={t.id} style={{
            background: '#16213e',
            border: `3px solid ${cor.border}`,
            boxShadow: `3px 3px 0 #000, 0 0 10px ${cor.border}55`,
            padding: '8px 16px',
            fontFamily: "'Press Start 2P', monospace",
            fontSize: '8px',
            color: cor.text,
            whiteSpace: 'nowrap',
            animation: 'toast-in 0.2s ease',
          }}>
            {t.mensagem}
          </div>
        )
      })}
    </div>
  )
}
