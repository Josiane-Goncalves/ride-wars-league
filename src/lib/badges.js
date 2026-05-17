// Fonte única de definição de badges — usada no dashboard, perfil e histórico
export const BADGES_DEF = [
  // ── Distância ──────────────────────────────────────────────────────────
  { id: 'pedal1',    icon: '🚴', label: '1º PEDAL',   desc: 'Primeiro km registrado',    cat: 'KM',
    checar: ({ kmTotal })    => kmTotal > 0 },
  { id: 'km100',     icon: '💯', label: '100 KM',      desc: '100 km acumulados',          cat: 'KM',
    checar: ({ kmTotal })    => kmTotal >= 100 },
  { id: 'km500',     icon: '🛣️', label: '500 KM',      desc: '500 km acumulados',          cat: 'KM',
    checar: ({ kmTotal })    => kmTotal >= 500 },
  { id: 'km1000',    icon: '🌍', label: '1.000 KM',    desc: '1.000 km acumulados',        cat: 'KM',
    checar: ({ kmTotal })    => kmTotal >= 1000 },
  { id: 'km5000',    icon: '🚀', label: '5.000 KM',    desc: '5.000 km acumulados',        cat: 'KM',
    checar: ({ kmTotal })    => kmTotal >= 5000 },

  // ── Streak ─────────────────────────────────────────────────────────────
  { id: 'streak7',   icon: '🔥', label: 'STREAK 7',    desc: '7 dias consecutivos',        cat: 'STREAK',
    checar: ({ streakDias }) => streakDias >= 7 },
  { id: 'streak30',  icon: '🔥', label: 'STREAK 30',   desc: '30 dias consecutivos',       cat: 'STREAK',
    checar: ({ streakDias }) => streakDias >= 30 },
  { id: 'streak100', icon: '💎', label: 'STREAK 100',  desc: '100 dias consecutivos',      cat: 'STREAK',
    checar: ({ streakDias }) => streakDias >= 100 },

  // ── Nível ──────────────────────────────────────────────────────────────
  { id: 'nivel2',    icon: '⭐', label: 'AMADOR',       desc: 'Alcançou nível 2',           cat: 'NÍVEL',
    checar: ({ nivel })      => nivel >= 2 },
  { id: 'nivel3',    icon: '🏆', label: 'VETERANO',     desc: 'Alcançou nível 3',           cat: 'NÍVEL',
    checar: ({ nivel })      => nivel >= 3 },
  { id: 'nivel4',    icon: '🎯', label: 'EXPERT',       desc: 'Alcançou nível 4',           cat: 'NÍVEL',
    checar: ({ nivel })      => nivel >= 4 },
  { id: 'nivel5',    icon: '👑', label: 'ELITE',        desc: 'Alcançou nível 5',           cat: 'NÍVEL',
    checar: ({ nivel })      => nivel >= 5 },
  { id: 'nivel6',    icon: '🌟', label: 'LENDA',        desc: 'Alcançou nível 6',           cat: 'NÍVEL',
    checar: ({ nivel })      => nivel >= 6 },
]

export function calcularBadges(stats) {
  return BADGES_DEF.map(b => ({ ...b, desbloqueada: b.checar(stats) }))
}
