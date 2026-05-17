export const MISSAO_SEMANAL_POOL = [
  { id: 'sem_5pedais',  icon: '🔄', texto: '5 PEDAIS NA SEMANA',    xp: 250, checar: (d) => d.pedaisSemana >= 5 },
  { id: 'sem_150km',    icon: '🛣️', texto: '150KM NA SEMANA',       xp: 350, checar: (d) => d.kmSemana >= 150 },
  { id: 'sem_280km',    icon: '🚀', texto: '280KM NA SEMANA',       xp: 500, checar: (d) => d.kmSemana >= 280 },
  { id: 'sem_streak5',  icon: '🔥', texto: 'STREAK DE 5 DIAS',      xp: 280, checar: (d) => d.streakDias >= 5 },
  { id: 'sem_streak10', icon: '💎', texto: 'STREAK DE 10 DIAS',     xp: 400, checar: (d) => d.streakDias >= 10 },
  { id: 'sem_boss',     icon: '💀', texto: 'DERROTAR O BOSS',       xp: 300, checar: (d) => d.bossDerrotado },
]

// 2 missões semanais fixas por semana, selecionadas por seed da weekKey
export function getMissoesDaSemana(weekKey) {
  const seed = weekKey.split('-W').reduce((a, n) => a * 100 + parseInt(n), 0)
  const indices = new Set()
  let i = 0
  while (indices.size < 2) {
    indices.add((seed * 31 + i * 17) % MISSAO_SEMANAL_POOL.length)
    i++
  }
  return [...indices].map(idx => MISSAO_SEMANAL_POOL[idx])
}

export const MISSAO_POOL = [
  { id: 'pedal_hoje',  icon: '🚴', texto: 'PEDALAR HOJE',          xp: 50,  checar: (d) => d.pedalouHoje },
  { id: 'km20_hoje',   icon: '📏', texto: 'PEDAL DE 20KM+ HOJE',   xp: 60,  checar: (d) => d.maxKmHoje >= 20 },
  { id: 'km40_hoje',   icon: '🏆', texto: 'PEDAL DE 40KM+ HOJE',   xp: 100, checar: (d) => d.maxKmHoje >= 40 },
  { id: 'km60_hoje',   icon: '⭐', texto: 'PEDAL DE 60KM+ HOJE',   xp: 150, checar: (d) => d.maxKmHoje >= 60 },
  { id: 'streak3',     icon: '🔥', texto: 'STREAK 3 DIAS',         xp: 60,  checar: (d) => d.streakDias >= 3 },
  { id: 'streak7',     icon: '🔥', texto: 'STREAK 7 DIAS',         xp: 120, checar: (d) => d.streakDias >= 7 },
  { id: 'dois_pedais', icon: '🔄', texto: '2 PEDAIS NA SEMANA',    xp: 70,  checar: (d) => d.pedaisSemana >= 2 },
  { id: 'tres_pedais', icon: '🔄', texto: '3 PEDAIS NA SEMANA',    xp: 110, checar: (d) => d.pedaisSemana >= 3 },
  { id: 'meta50km',    icon: '🎯', texto: 'META 50KM SEMANAL',     xp: 100, checar: (d) => d.kmSemana >= 50 },
  { id: 'meta100km',   icon: '💯', texto: 'META 100KM SEMANAL',    xp: 200, checar: (d) => d.kmSemana >= 100 },
  { id: 'meta200km',   icon: '🌟', texto: 'META 200KM SEMANAL',    xp: 400, checar: (d) => d.kmSemana >= 200 },
  { id: 'boss10pct',   icon: '⚔',  texto: '10% DO HP DO BOSS',    xp: 70,  checar: (d) => d.kmSemana >= d.bossHp * 0.1 },
  { id: 'boss50pct',   icon: '⚔',  texto: '50% DO HP DO BOSS',    xp: 160, checar: (d) => d.kmSemana >= d.bossHp * 0.5 },
  { id: 'boss_full',   icon: '💀', texto: 'DERROTAR O BOSS',       xp: 0,   checar: (d) => d.bossDerrotado },
]

// 3 missões diferentes por dia, selecionadas por seed da data
export function getMissoesDodia(dateStr = new Date().toISOString().split('T')[0]) {
  const seed = parseInt(dateStr.replace(/-/g, ''), 10)
  const indices = new Set()
  let i = 0
  while (indices.size < 3) {
    indices.add((seed * 31 + i * 17) % MISSAO_POOL.length)
    i++
  }
  return [...indices].map(idx => MISSAO_POOL[idx])
}
