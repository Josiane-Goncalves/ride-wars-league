import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">

      <p style={{ color: '#e74c3c', fontSize: '48px', fontFamily: "'Press Start 2P', monospace",
        textShadow: '4px 4px 0 #550000', marginBottom: '8px' }}>
        404
      </p>

      <p style={{ color: '#f0c030', fontSize: '12px', fontFamily: "'Press Start 2P', monospace",
        textShadow: '2px 2px 0 #664400', marginBottom: '4px' }}>
        GAME OVER
      </p>

      <p style={{ color: '#555', fontSize: '8px', fontFamily: "'Press Start 2P', monospace",
        marginBottom: '32px', lineHeight: 1.8 }}>
        PÁGINA NÃO ENCONTRADA.<br />O BOSS ENGOLIU ESSA ROTA.
      </p>

      <div style={{ fontSize: '48px', marginBottom: '32px', animation: 'blink 1s step-end infinite' }}>
        👾
      </div>

      <Link href="/dashboard"
        style={{
          background: '#00ff41', color: '#000', border: 'none',
          padding: '16px 24px', fontFamily: "'Press Start 2P', monospace",
          fontSize: '9px', cursor: 'pointer', display: 'block',
          boxShadow: '4px 4px 0 #005500', textDecoration: 'none',
        }}>
        ▶ CONTINUAR JOGO
      </Link>

      <p style={{ color: '#333', fontSize: '7px', fontFamily: "'Press Start 2P', monospace",
        marginTop: '24px', animation: 'blink 1s step-end infinite' }}>
        INSERT COIN TO CONTINUE
      </p>

    </div>
  )
}
