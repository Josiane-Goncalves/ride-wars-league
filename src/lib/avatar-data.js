const D_COLOR = '#0a0a18'

const BASE = [
  [5,2,'D'],[6,2,'D'],[7,2,'D'],[8,2,'D'],[9,2,'D'],[10,2,'D'],
  [4,3,'D'],[11,3,'D'],
  [3,4,'D'],[12,4,'D'],[3,5,'D'],[12,5,'D'],
  [3,6,'D'],[12,6,'D'],[3,7,'D'],[12,7,'D'],
  [3,8,'D'],[12,8,'D'],[3,9,'D'],[12,9,'D'],
  [4,10,'D'],[11,10,'D'],
  [5,11,'D'],[10,11,'D'],
  [6,12,'D'],[7,12,'D'],[8,12,'D'],[9,12,'D'],
  [5,3,'B'],[6,3,'B'],[7,3,'B'],[8,3,'B'],[9,3,'B'],[10,3,'B'],
  [4,4,'B'],[5,4,'B'],[6,4,'B'],[7,4,'B'],[8,4,'B'],[9,4,'B'],[10,4,'B'],[11,4,'B'],
  [4,5,'B'],[5,5,'B'],[6,5,'B'],[7,5,'B'],[8,5,'B'],[9,5,'B'],[10,5,'B'],[11,5,'B'],
  [4,6,'B'],[5,6,'B'],[6,6,'B'],[7,6,'B'],[8,6,'B'],[9,6,'B'],[10,6,'B'],[11,6,'B'],
  [4,7,'B'],[5,7,'B'],[6,7,'B'],[7,7,'B'],[8,7,'B'],[9,7,'B'],[10,7,'B'],[11,7,'B'],
  [4,8,'B'],[5,8,'B'],[6,8,'B'],[7,8,'B'],[8,8,'B'],[9,8,'B'],[10,8,'B'],[11,8,'B'],
  [4,9,'B'],[5,9,'B'],[6,9,'B'],[7,9,'B'],[8,9,'B'],[9,9,'B'],[10,9,'B'],[11,9,'B'],
  [5,10,'B'],[6,10,'B'],[7,10,'B'],[8,10,'B'],[9,10,'B'],[10,10,'B'],
  [6,11,'B'],[7,11,'B'],[8,11,'B'],[9,11,'B'],
]

export const D_COLOR_EXPORT = D_COLOR

export const AVATARS = [
  {
    id: 'corvo', name: 'CORVO NEON', category: 'ANIMAL', rarity: 'COMUM', rarityClass: 'comum',
    colors: { B: '#3a3a5c', A: '#f0c030', E: '#00ff41', D: D_COLOR },
    pixels: [...BASE,[7,0,'D'],[6,1,'D'],[7,1,'D'],[8,1,'D'],[5,5,'E'],[9,5,'E'],[7,7,'A']],
  },
  {
    id: 'fantasma', name: 'FANTASMA MTB', category: 'CYBER', rarity: 'COMUM', rarityClass: 'comum',
    colors: { B: '#bd93f9', A: '#6272a4', E: '#0a0a18', D: D_COLOR },
    pixels: [...BASE,[5,0,'D'],[7,0,'D'],[9,0,'D'],[4,1,'D'],[5,1,'B'],[6,1,'D'],[7,1,'B'],[8,1,'D'],[9,1,'B'],[10,1,'D'],[5,5,'E'],[9,5,'E'],[7,8,'A'],[8,8,'A']],
  },
  {
    id: 'lobo', name: 'LOBO SPRINT', category: 'ANIMAL', rarity: 'RARO', rarityClass: 'raro',
    colors: { B: '#6272a4', A: '#f8f8f2', E: '#f0c030', D: D_COLOR },
    pixels: [...BASE,[4,0,'D'],[5,0,'D'],[10,0,'D'],[11,0,'D'],[4,1,'B'],[5,1,'D'],[10,1,'D'],[11,1,'B'],[5,5,'E'],[9,5,'E'],[6,7,'A'],[7,7,'A'],[8,7,'A'],[6,8,'A'],[7,8,'A'],[8,8,'A']],
  },
  {
    id: 'raposa', name: 'RAPOSA CIRCUITO', category: 'ANIMAL', rarity: 'RARO', rarityClass: 'raro',
    colors: { B: '#e67e22', A: '#f8f8f2', E: '#0a0a18', D: D_COLOR },
    pixels: [...BASE,[3,0,'D'],[4,0,'D'],[11,0,'D'],[12,0,'D'],[3,1,'D'],[4,1,'B'],[11,1,'B'],[12,1,'D'],[5,5,'E'],[9,5,'E'],[5,6,'A'],[10,6,'A'],[5,7,'A'],[10,7,'A']],
  },
  {
    id: 'caveira', name: 'CAVEIRA RIDER', category: 'CYBER', rarity: 'ÉPICO', rarityClass: 'epico',
    colors: { B: '#c8c8cc', A: '#555566', E: '#9b59b6', D: D_COLOR },
    pixels: [...BASE,[5,5,'E'],[6,5,'E'],[9,5,'E'],[10,5,'E'],[5,6,'E'],[6,6,'E'],[9,6,'E'],[10,6,'E'],[7,8,'A'],[8,8,'A'],[5,10,'A'],[7,10,'A'],[9,10,'A']],
  },
  {
    id: 'cobra', name: 'COBRA NITRO', category: 'ANIMAL', rarity: 'ÉPICO', rarityClass: 'epico',
    colors: { B: '#50fa7b', A: '#e74c3c', E: '#e74c3c', D: D_COLOR },
    pixels: [...BASE,[5,4,'E'],[5,5,'E'],[5,6,'E'],[9,4,'E'],[9,5,'E'],[9,6,'E'],[7,13,'A'],[8,13,'A'],[6,14,'A'],[9,14,'A']],
  },
  {
    id: 'byte', name: 'BYTE RACER', category: 'ARCADE', rarity: 'ÉPICO', rarityClass: 'epico',
    colors: { B: '#8be9fd', A: '#ff79c6', E: '#f0c030', D: D_COLOR },
    pixels: [...BASE,[5,0,'D'],[5,1,'D'],[10,0,'D'],[10,1,'D'],[5,5,'E'],[6,5,'E'],[9,5,'E'],[10,5,'E'],[5,7,'A'],[6,7,'A'],[8,7,'A'],[9,7,'A'],[5,8,'A'],[10,8,'A']],
  },
  {
    id: 'glitch', name: 'GLITCH RIDER', category: 'ARCADE', rarity: 'LENDÁRIO', rarityClass: 'lendario',
    colors: { B: '#ff79c6', A: '#00ff41', E: '#f0c030', D: D_COLOR },
    pixels: [...BASE,[7,0,'D'],[8,0,'A'],[6,1,'D'],[7,1,'D'],[9,1,'A'],[10,1,'D'],[5,5,'E'],[9,5,'A'],[4,6,'A'],[10,4,'A'],[6,7,'A'],[8,7,'A'],[10,7,'A'],[5,8,'A'],[7,8,'A']],
  },
]

export function isDesbloqueado(avatar, stats = {}) {
  const { kmTotal = 0, streakDays = 0, nivel = 1 } = stats
  if (avatar.rarity === 'COMUM')    return true
  if (avatar.rarity === 'RARO')     return kmTotal >= 50 || streakDays >= 3
  if (avatar.rarity === 'ÉPICO')    return kmTotal >= 200 || nivel >= 3
  if (avatar.rarity === 'LENDÁRIO') return streakDays >= 30 || nivel >= 6
  return false
}

export function getAvatarById(id) {
  return AVATARS.find(a => a.id === id) || AVATARS[0]
}
