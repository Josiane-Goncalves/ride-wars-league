'use client'

export default function WeeklySummary({ km, pedais, onClose }) {
  const mensagem = km >= 200 ? '★ SEMANA ÉPICA!' :
                   km >= 100 ? '★ SEMANA ACIMA DE 100KM!' :
                   km >= 50  ? 'BOA SEMANA!' :
                   km > 0    ? 'CONTINUE PEDALANDO!' :
                               'NENHUM PEDAL NA SEMANA PASSADA.'

  const cor = km >= 100 ? '#f0c030' : km > 0 ? '#00ff41' : '#555'

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 2000, padding: '16px',
    }}>
      <div className="pixel-box p-5 w-full max-w-xs text-center">

        <p style={{ color: '#9b59b6', fontSize: '6px', fontFamily: 'inherit', marginBottom: '6px', letterSpacing: '2px' }}>
          SEMANA ENCERRADA
        </p>
        <h2 className="text-xs mb-5" style={{ color: '#00ff41' }}>SEU RESUMO</h2>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          {[
            { label: 'KM', valor: km.toFixed(1), cor: '#00ff41' },
            { label: 'PEDAIS', valor: pedais, cor: '#00ff41' },
          ].map(({ label, valor, cor: c }) => (
            <div key={label} className="stat-cell text-center">
              <div style={{ color: c, fontSize: '16px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
              <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Mensagem motivacional */}
        <p className={km >= 50 ? 'blink' : ''} style={{
          color: cor, fontSize: '8px', fontFamily: 'inherit',
          marginBottom: '20px', lineHeight: 1.8,
        }}>
          {mensagem}
        </p>

        <button onClick={onClose} className="pixel-btn text-xs py-3 w-full">
          ▶ NOVA SEMANA
        </button>
      </div>
    </div>
  )
}
