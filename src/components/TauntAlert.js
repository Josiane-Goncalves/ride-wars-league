'use client'

import Link from 'next/link'
import { getMensagemById } from '@/lib/taunts'

export default function TauntAlert({ taunts, onClose }) {
  if (!taunts || taunts.length === 0) return null

  const grupoId = taunts[0]?.group_id

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '16px',
    }}>
      <div className="pixel-box p-5 w-full max-w-xs text-center"
           style={{ borderColor: '#e74c3c', borderWidth: '4px' }}>

        {/* Ícone piscando */}
        <div className="blink" style={{ fontSize: '36px', marginBottom: '8px', lineHeight: 1 }}>⚔</div>

        <h2 className="text-xs mb-1" style={{ color: '#e74c3c' }}>
          {taunts.length > 1 ? 'VOCÊ FOI PROVOCADO!' : 'PROVOCAÇÃO RECEBIDA!'}
        </h2>
        {taunts.length > 1 && (
          <p style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit', marginBottom: '4px' }}>
            {taunts.length} NOVAS MENSAGENS
          </p>
        )}

        {/* Lista de provocações */}
        <div className="flex flex-col gap-2 mt-4 mb-4">
          {taunts.map(t => (
            <div key={t.id} style={{
              background: '#0a0a0a', border: '2px solid #e74c3c',
              padding: '10px', textAlign: 'left',
            }}>
              <p style={{ color: '#555', fontSize: '5px', fontFamily: 'inherit', marginBottom: '5px' }}>
                {t.profiles?.nickname?.toUpperCase() || '???'} DIZ:
              </p>
              <p style={{ color: '#fff', fontSize: '8px', fontFamily: 'inherit', lineHeight: 1.7 }}>
                {getMensagemById(t.message_key).texto}
              </p>
            </div>
          ))}
        </div>

        {/* Ações */}
        <div className="flex gap-2">
          {grupoId ? (
            <Link href={`/groups/${grupoId}`} onClick={onClose}
              className="pixel-btn pixel-btn-red flex-1 text-xs py-3">
              ⚔ REVIDAR
            </Link>
          ) : null}
          <button onClick={onClose}
            style={{
              flex: 1, background: 'transparent', border: '2px solid #333',
              color: '#555', fontSize: '7px', fontFamily: 'inherit',
              padding: '10px', cursor: 'pointer',
            }}>
            FECHAR
          </button>
        </div>
      </div>
    </div>
  )
}
