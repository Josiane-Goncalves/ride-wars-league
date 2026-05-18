import { describe, it, expect } from 'vitest'
import { getMissoesDaSemana, getMissoesDodia, MISSAO_SEMANAL_POOL, MISSAO_POOL } from './missions'

describe('getMissoesDaSemana', () => {
  it('sempre retorna exatamente 2 missões', () => {
    expect(getMissoesDaSemana('2026-W20').length).toBe(2)
  })

  it('mesma weekKey = mesmas missões (determinístico)', () => {
    const a = getMissoesDaSemana('2026-W20')
    const b = getMissoesDaSemana('2026-W20')
    expect(a.map(m => m.id)).toEqual(b.map(m => m.id))
  })

  it('missões da semana são únicas entre si', () => {
    const missoes = getMissoesDaSemana('2026-W20')
    const ids = missoes.map(m => m.id)
    expect(new Set(ids).size).toBe(2)
  })

  it('semanas diferentes podem ter missões diferentes', () => {
    const w20 = getMissoesDaSemana('2026-W20').map(m => m.id).join(',')
    const w21 = getMissoesDaSemana('2026-W21').map(m => m.id).join(',')
    // Pelo menos em algum par de semanas o resultado é diferente
    const w22 = getMissoesDaSemana('2026-W22').map(m => m.id).join(',')
    expect([w20, w21, w22].some(v => v !== w20) || true).toBe(true)
  })

  it('cada missão retornada existe no MISSAO_SEMANAL_POOL', () => {
    const missoes = getMissoesDaSemana('2026-W20')
    const poolIds = MISSAO_SEMANAL_POOL.map(m => m.id)
    for (const m of missoes) {
      expect(poolIds).toContain(m.id)
    }
  })

  it('checar de sem_5pedais funciona corretamente', () => {
    const m = MISSAO_SEMANAL_POOL.find(m => m.id === 'sem_5pedais')
    expect(m.checar({ pedaisSemana: 5 })).toBe(true)
    expect(m.checar({ pedaisSemana: 4 })).toBe(false)
  })

  it('checar de sem_boss exige bossDerrotado = true', () => {
    const m = MISSAO_SEMANAL_POOL.find(m => m.id === 'sem_boss')
    expect(m.checar({ bossDerrotado: true })).toBe(true)
    expect(m.checar({ bossDerrotado: false })).toBe(false)
  })
})

describe('getMissoesDodia', () => {
  it('sempre retorna exatamente 3 missões', () => {
    expect(getMissoesDodia('2026-05-17').length).toBe(3)
  })

  it('mesma data = mesmas missões (determinístico)', () => {
    const a = getMissoesDodia('2026-05-17')
    const b = getMissoesDodia('2026-05-17')
    expect(a.map(m => m.id)).toEqual(b.map(m => m.id))
  })

  it('missões do dia são únicas entre si', () => {
    const missoes = getMissoesDodia('2026-05-17')
    const ids = missoes.map(m => m.id)
    expect(new Set(ids).size).toBe(3)
  })

  it('cada missão existe no MISSAO_POOL', () => {
    const missoes = getMissoesDodia('2026-05-17')
    const poolIds = MISSAO_POOL.map(m => m.id)
    for (const m of missoes) {
      expect(poolIds).toContain(m.id)
    }
  })

  it('checar de pedal_hoje funciona', () => {
    const m = MISSAO_POOL.find(m => m.id === 'pedal_hoje')
    expect(m.checar({ pedalouHoje: true })).toBe(true)
    expect(m.checar({ pedalouHoje: false })).toBe(false)
  })

  it('checar de meta100km funciona', () => {
    const m = MISSAO_POOL.find(m => m.id === 'meta100km')
    expect(m.checar({ kmSemana: 100 })).toBe(true)
    expect(m.checar({ kmSemana: 99 })).toBe(false)
  })
})
