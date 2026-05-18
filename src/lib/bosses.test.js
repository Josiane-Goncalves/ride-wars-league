import { describe, it, expect } from 'vitest'
import { getWeekKey, getBossAtual, getSegundosAteFimDaSemana, formatarCountdown } from './bosses'

describe('getWeekKey', () => {
  it('retorna formato YYYY-WNN', () => {
    const key = getWeekKey(new Date('2026-05-17'))
    expect(key).toMatch(/^\d{4}-W\d{2}$/)
  })

  it('dois dias da mesma semana ISO retornam a mesma chave', () => {
    // Usa quarta e quinta do mesmo intervalo — evita borda de fuso
    const qua = getWeekKey(new Date('2026-05-13'))
    const qui = getWeekKey(new Date('2026-05-14'))
    expect(qua).toBe(qui)
  })

  it('quartas-feiras de semanas diferentes retornam chaves diferentes', () => {
    const w20 = getWeekKey(new Date('2026-05-13'))
    const w21 = getWeekKey(new Date('2026-05-20'))
    expect(w20).not.toBe(w21)
  })

  it('número da semana tem sempre 2 dígitos', () => {
    const key = getWeekKey(new Date('2026-01-05')) // semana 2
    expect(key.split('-W')[1].length).toBe(2)
  })
})

describe('getBossAtual', () => {
  it('retorna um boss com id, nome, emoji, hp e xp', () => {
    const boss = getBossAtual(new Date('2026-05-17'))
    expect(boss).toHaveProperty('id')
    expect(boss).toHaveProperty('nome')
    expect(boss).toHaveProperty('emoji')
    expect(boss).toHaveProperty('hp')
    expect(boss).toHaveProperty('xp')
  })

  it('boss rotaciona — semanas diferentes podem ter bosses diferentes', () => {
    const b1 = getBossAtual(new Date('2026-05-11'))
    const b2 = getBossAtual(new Date('2026-05-18'))
    // Não precisa ser diferente, mas a função não pode travar
    expect(b1).toBeTruthy()
    expect(b2).toBeTruthy()
  })

  it('hp é sempre maior que 0', () => {
    const boss = getBossAtual()
    expect(boss.hp).toBeGreaterThan(0)
  })
})

describe('getSegundosAteFimDaSemana', () => {
  it('retorna número positivo', () => {
    expect(getSegundosAteFimDaSemana()).toBeGreaterThan(0)
  })

  it('nunca excede 7 dias em segundos', () => {
    expect(getSegundosAteFimDaSemana()).toBeLessThanOrEqual(7 * 24 * 3600)
  })
})

describe('formatarCountdown', () => {
  it('3 dias = "3D XH YM"', () => {
    const resultado = formatarCountdown(3 * 86400 + 2 * 3600 + 15 * 60)
    expect(resultado).toMatch(/^3D/)
  })

  it('menos de 1 dia mostra horas e minutos', () => {
    const resultado = formatarCountdown(5 * 3600 + 30 * 60)
    expect(resultado).toMatch(/^5H 30M/)
  })

  it('menos de 1 hora mostra só minutos', () => {
    expect(formatarCountdown(45 * 60)).toBe('45M')
  })

  it('0 segundos retorna "0M"', () => {
    expect(formatarCountdown(0)).toBe('0M')
  })
})
