import { describe, it, expect } from 'vitest'
import { AVATARS, isDesbloqueado, getAvatarById } from '@/lib/avatar-data'

describe('AVATARS', () => {
  it('tem pelo menos um avatar', () => {
    expect(AVATARS.length).toBeGreaterThan(0)
  })

  it('cada avatar tem id, name, rarity e pixels', () => {
    for (const av of AVATARS) {
      expect(av).toHaveProperty('id')
      expect(av).toHaveProperty('name')
      expect(av).toHaveProperty('rarity')
      expect(av.pixels.length).toBeGreaterThan(0)
    }
  })
})

describe('getAvatarById', () => {
  it('retorna o avatar correto pelo id', () => {
    const av = getAvatarById('corvo')
    expect(av.id).toBe('corvo')
  })

  it('retorna o primeiro avatar se id não existe', () => {
    const av = getAvatarById('inexistente')
    expect(av).toBe(AVATARS[0])
  })
})

describe('isDesbloqueado', () => {
  it('avatares COMUNS sempre desbloqueados', () => {
    const comuns = AVATARS.filter(a => a.rarity === 'COMUM')
    for (const av of comuns) {
      expect(isDesbloqueado(av, {})).toBe(true)
    }
  })

  it('RARO desbloqueado com 50+ km', () => {
    const raro = AVATARS.find(a => a.rarity === 'RARO')
    expect(isDesbloqueado(raro, { kmTotal: 50 })).toBe(true)
  })

  it('RARO desbloqueado com streak 3+ dias', () => {
    const raro = AVATARS.find(a => a.rarity === 'RARO')
    expect(isDesbloqueado(raro, { streakDays: 3 })).toBe(true)
  })

  it('RARO bloqueado sem critérios', () => {
    const raro = AVATARS.find(a => a.rarity === 'RARO')
    expect(isDesbloqueado(raro, { kmTotal: 0, streakDays: 0 })).toBe(false)
  })

  it('ÉPICO desbloqueado com 200+ km', () => {
    const epico = AVATARS.find(a => a.rarity === 'ÉPICO')
    expect(isDesbloqueado(epico, { kmTotal: 200 })).toBe(true)
  })

  it('LENDÁRIO desbloqueado com streak 30+ dias', () => {
    const lendario = AVATARS.find(a => a.rarity === 'LENDÁRIO')
    expect(isDesbloqueado(lendario, { streakDays: 30 })).toBe(true)
  })

  it('LENDÁRIO bloqueado sem critérios', () => {
    const lendario = AVATARS.find(a => a.rarity === 'LENDÁRIO')
    expect(isDesbloqueado(lendario, { kmTotal: 0, streakDays: 0, nivel: 1 })).toBe(false)
  })
})
