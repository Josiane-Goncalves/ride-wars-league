// HP máximo: 200 km por semana
const BOSSES = [
  { id: 'pneu',    nome: 'PNEU FURADO',        emoji: '🔧', desc: '"Sempre na hora errada"',        hp: 60,  xp: 180 },
  { id: 'corrente',nome: 'CORRENTE ENFERRUJADA',emoji: '⛓',  desc: '"Ranger até a derrota"',         hp: 80,  xp: 220 },
  { id: 'vaca',    nome: 'A VACA DA ESTRADA',   emoji: '🐄', desc: '"Para não parar na cidade"',     hp: 100, xp: 280 },
  { id: 'cachorro',nome: 'O CACHORRO FEROZ',    emoji: '🐕', desc: '"Late mas pedala mais rápido"',  hp: 120, xp: 320 },
  { id: 'calor',   nome: 'O CALOR ABSURDO',     emoji: '☀️', desc: '"40°C e subindo"',               hp: 140, xp: 380 },
  { id: 'subida',  nome: 'A SUBIDA SEM FIM',    emoji: '⛰',  desc: '"Não tem topo"',                hp: 200, xp: 500 },
  { id: 'chuva',   nome: 'CHUVA DE GRANIZO',    emoji: '🌧', desc: '"Quem pedala na chuva é lenda"', hp: 90,  xp: 250 },
  { id: 'barro',   nome: 'O BARRO PESADO',      emoji: '💧', desc: '"Trail depois da chuva"',        hp: 70,  xp: 200 },
  { id: 'vento',   nome: 'O VENTO CONTRA',      emoji: '💨', desc: '"Invisível. Cruel. Implacável"', hp: 160, xp: 420 },
  { id: 'lama',    nome: 'REI DA LAMA',         emoji: '🏔', desc: '"Você vai sujar tudo"',          hp: 180, xp: 460 },
]

// Retorna a chave ISO da semana atual: ex "2026-W21"
export function getWeekKey(date = new Date()) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const week1 = new Date(d.getFullYear(), 0, 4)
  const weekNum = 1 + Math.round(((d - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7)
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`
}

// Retorna o boss da semana atual (rotação por índice da semana)
export function getBossAtual(date = new Date()) {
  const key = getWeekKey(date)
  const weekNum = parseInt(key.split('-W')[1], 10)
  return BOSSES[weekNum % BOSSES.length]
}

// Retorna segundos até domingo 23:59:59
export function getSegundosAteFimDaSemana(date = new Date()) {
  const fim = new Date(date)
  fim.setDate(fim.getDate() + (7 - fim.getDay()) % 7 || 7)
  fim.setHours(23, 59, 59, 999)
  return Math.max(0, Math.floor((fim - date) / 1000))
}

// Retorna segundos até meia-noite de hoje
export function getSegundosAteMeioNoite(date = new Date()) {
  const fim = new Date(date)
  fim.setHours(23, 59, 59, 999)
  return Math.max(0, Math.floor((fim - date) / 1000))
}

// Formata countdown: "3D 14H 22M"
export function formatarCountdown(segundos) {
  const d = Math.floor(segundos / 86400)
  const h = Math.floor((segundos % 86400) / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  if (d > 0) return `${d}D ${h}H ${m}M`
  if (h > 0) return `${h}H ${m}M`
  return `${m}M`
}
