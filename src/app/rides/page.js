'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

function formatarData(dateStr) {
  const [ano, mes, dia] = dateStr.split('-')
  return `${dia}/${mes}/${ano}`
}

function formatarDuracao(min) {
  if (!min) return null
  const h = Math.floor(min / 60)
  const m = min % 60
  return h > 0 ? `${h}h${m > 0 ? m + 'm' : ''}` : `${m}m`
}

export default function Rides() {
  const [rides, setRides]         = useState([])
  const [carregando, setCarregando] = useState(true)
  const [total, setTotal]         = useState({ km: 0, xp: 0, count: 0 })

  const supabase = createClient()
  const router   = useRouter()

  useEffect(() => { carregar() }, [])

  async function carregar() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/'); return }

    const { data } = await supabase
      .from('rides')
      .select('id, ride_date, km, duration_minutes, elevation_meters, xp_earned, verified, strava_url')
      .eq('user_id', user.id)
      .order('ride_date', { ascending: false })
      .limit(100)

    const lista = data || []
    setRides(lista)
    setTotal({
      km:    lista.reduce((s, r) => s + Number(r.km), 0),
      xp:    lista.reduce((s, r) => s + Number(r.xp_earned || 0), 0),
      count: lista.length,
    })
    setCarregando(false)
  }

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xs blink" style={{ color: '#00ff41' }}>CARREGANDO...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-24 p-3">
    <div className="max-w-2xl mx-auto">

      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <Link href="/profile" className="pixel-btn pixel-btn-red px-2 py-1" style={{ fontSize: '7px' }}>←</Link>
        <div>
          <p style={{ color: '#9b59b6', fontSize: '7px', fontFamily: 'inherit' }}>RIDE WARS LEAGUE</p>
          <h1 className="text-xs mt-1" style={{ color: '#00ff41' }}>HISTÓRICO DE PEDAIS</h1>
        </div>
      </div>

      {/* Totais */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'TOTAL',  valor: total.count,          cor: '#00ff41' },
          { label: 'KM',     valor: total.km.toFixed(1),  cor: '#00ff41' },
          { label: 'XP',     valor: total.xp,             cor: '#f0c030' },
        ].map(({ label, valor, cor }) => (
          <div key={label} className="stat-cell text-center">
            <div style={{ color: cor, fontSize: '11px', fontFamily: 'inherit', marginBottom: '4px' }}>{valor}</div>
            <div style={{ color: '#444', fontSize: '5px', fontFamily: 'inherit' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Lista */}
      {rides.length === 0 ? (
        <div className="pixel-box p-6 text-center">
          <p style={{ color: '#555', fontSize: '8px', fontFamily: 'inherit', marginBottom: '8px' }}>
            NENHUM PEDAL REGISTRADO
          </p>
          <Link href="/register-ride" className="pixel-btn text-xs py-3" style={{ display: 'block' }}>
            ▶ REGISTRAR PRIMEIRO PEDAL
          </Link>
        </div>
      ) : (
        <div className="pixel-box">
          {rides.map((ride, i) => (
            <div key={ride.id} style={{
              padding: '10px 12px',
              borderBottom: i < rides.length - 1 ? '1px solid #1a2a40' : 'none',
              display: 'grid',
              gridTemplateColumns: '1fr auto',
              gap: '8px',
              alignItems: 'center',
            }}>
              {/* Coluna principal */}
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span style={{ color: '#555', fontSize: '6px', fontFamily: 'inherit' }}>
                    {formatarData(ride.ride_date)}
                  </span>
                  {ride.verified && (
                    <span style={{ color: '#00ff41', fontSize: '5px', fontFamily: 'inherit',
                      border: '1px solid #00ff41', padding: '1px 3px' }}>
                      ✓ STRAVA
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span style={{ color: '#00ff41', fontSize: '12px', fontFamily: 'inherit' }}>
                    {Number(ride.km).toFixed(1)} km
                  </span>
                  {ride.duration_minutes && (
                    <span style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit' }}>
                      ⏱ {formatarDuracao(ride.duration_minutes)}
                    </span>
                  )}
                  {ride.elevation_meters > 0 && (
                    <span style={{ color: '#555', fontSize: '7px', fontFamily: 'inherit' }}>
                      ⛰ {ride.elevation_meters}m
                    </span>
                  )}
                </div>
              </div>

              {/* XP */}
              <div style={{ textAlign: 'right' }}>
                <span style={{ color: '#f0c030', fontSize: '8px', fontFamily: 'inherit' }}>
                  +{ride.xp_earned} XP
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>

    <nav className="fixed bottom-0 left-0 right-0 flex" style={{ background: '#16213e', borderTop: '3px solid #00ff41' }}>
      <Link href="/dashboard" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#555' }}>🏠 HOME</span>
      </Link>
      <Link href="/groups" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#555' }}>⚔ GRUPOS</span>
      </Link>
      <Link href="/profile" className="flex-1 text-center py-3">
        <span className="text-xs" style={{ color: '#00ff41' }}>👤 PERFIL</span>
      </Link>
    </nav>
    </div>
  )
}
