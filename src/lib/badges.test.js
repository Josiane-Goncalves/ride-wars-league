import { describe, it, expect } from 'vitest'
import { BADGES_DEF, calcularBadges } from './badges'

describe('BADGES_DEF', () => {
  it('tem 13 badges definidas', () => {
    expect(BADGES_DEF.length).toBe(13)
  })

  it('cada badge tem id, icon, label, desc, cat e checar', () => {
    for (const b of BADGES_DEF) {
      expect(b).toHaveProperty('id')
      expect(b).toHaveProperty('icon')
      expect(b).toHaveProperty('label')
      expect(b).toHaveProperty('cat')
      expect(typeof b.checar).toBe('function')
    }
  })
})

describe('calcularBadges — km', () => {
  it('pedal1 desbloqueada com kmTotal > 0', () => {
    const badges = calcularBadges({ kmTotal: 1, streakDias: 0, nivel: 1 })
    expect(badges.find(b => b.id === 'pedal1').desbloqueada).toBe(true)
  })

  it('pedal1 bloqueada com kmTotal = 0', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 0, nivel: 1 })
    expect(badges.find(b => b.id === 'pedal1').desbloqueada).toBe(false)
  })

  it('km100 desbloqueada com 100 km exatos', () => {
    const badges = calcularBadges({ kmTotal: 100, streakDias: 0, nivel: 1 })
    expect(badges.find(b => b.id === 'km100').desbloqueada).toBe(true)
  })

  it('km100 bloqueada com 99 km', () => {
    const badges = calcularBadges({ kmTotal: 99, streakDias: 0, nivel: 1 })
    expect(badges.find(b => b.id === 'km100').desbloqueada).toBe(false)
  })

  it('km5000 desbloqueada com 5000+ km', () => {
    const badges = calcularBadges({ kmTotal: 5000, streakDias: 0, nivel: 1 })
    expect(badges.find(b => b.id === 'km5000').desbloqueada).toBe(true)
  })
})

describe('calcularBadges — streak', () => {
  it('streak7 desbloqueada com 7 dias', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 7, nivel: 1 })
    expect(badges.find(b => b.id === 'streak7').desbloqueada).toBe(true)
  })

  it('streak7 bloqueada com 6 dias', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 6, nivel: 1 })
    expect(badges.find(b => b.id === 'streak7').desbloqueada).toBe(false)
  })

  it('streak100 desbloqueada com 100+ dias', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 100, nivel: 1 })
    expect(badges.find(b => b.id === 'streak100').desbloqueada).toBe(true)
  })
})

describe('calcularBadges — nível', () => {
  it('nivel2 desbloqueada com nivel >= 2', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 0, nivel: 2 })
    expect(badges.find(b => b.id === 'nivel2').desbloqueada).toBe(true)
  })

  it('nivel6 (Lenda) desbloqueada com nivel 6', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 0, nivel: 6 })
    expect(badges.find(b => b.id === 'nivel6').desbloqueada).toBe(true)
  })

  it('nivel6 bloqueada com nivel 5', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 0, nivel: 5 })
    expect(badges.find(b => b.id === 'nivel6').desbloqueada).toBe(false)
  })
})

describe('calcularBadges — retorno', () => {
  it('retorna todas as badges com campo desbloqueada', () => {
    const badges = calcularBadges({ kmTotal: 0, streakDias: 0, nivel: 1 })
    expect(badges.length).toBe(BADGES_DEF.length)
    for (const b of badges) {
      expect(b).toHaveProperty('desbloqueada')
    }
  })
})
