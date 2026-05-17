'use client'

export default function GlobalError({ reset }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">

      <div className="text-center mb-6">
        <h1 className="text-xl mb-1" style={{ color: '#e74c3c', textShadow: '3px 3px 0 #550000' }}>GAME</h1>
        <h2 className="text-sm" style={{ color: '#e74c3c', textShadow: '2px 2px 0 #550000' }}>OVER</h2>
      </div>

      <div className="pixel-box p-6 w-full max-w-xs text-center" style={{ borderColor: '#e74c3c' }}>
        <p style={{ fontSize: '40px', marginBottom: '12px', lineHeight: 1 }}>☠</p>
        <p className="text-xs mb-2" style={{ color: '#e74c3c' }}>ERRO INESPERADO</p>
        <p style={{
          color: '#555', fontSize: '6px', fontFamily: 'inherit',
          lineHeight: '2.2', marginBottom: '20px',
        }}>
          PODE SER UMA FALHA DE REDE OU O SERVIDOR TEMPORARIAMENTE INDISPONÍVEL.
        </p>
        <button
          onClick={reset}
          className="pixel-btn text-xs py-3 w-full"
        >
          ↺ TENTAR NOVAMENTE
        </button>
        <a href="/dashboard"
          style={{
            display: 'block', marginTop: '10px', color: '#333',
            fontSize: '6px', fontFamily: 'inherit', textDecoration: 'none',
          }}>
          IR PARA O INÍCIO
        </a>
      </div>

      <p className="mt-6 text-xs blink" style={{ color: '#333' }}>INSERT COIN TO CONTINUE</p>
    </div>
  )
}
