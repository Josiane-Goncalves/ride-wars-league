import { describe, it, expect } from 'vitest'
import { calcularXPdoPedal, calcularNivel } from './xp'

describe('calcularXPdoPedal', () => {
  it('1 km sem streak = 10 XP', () => {
    expect(calcularXPdoPedal(1, 0)).toBe(10)
  })

  it('10 km sem streak = 100 XP', () => {
    expect(calcularXPdoPedal(10, 0)).toBe(100)
  })

  it('streak 3+ dias aplica multiplicador 1.5x', () => {
    expect(calcularXPdoPedal(10, 3)).toBe(150)
    expect(calcularXPdoPedal(10, 6)).toBe(150)
  })

  it('streak 7+ dias aplica multiplicador 2x', () => {
    expect(calcularXPdoPedal(10, 7)).toBe(200)
    expect(calcularXPdoPedal(10, 30)).toBe(200)
  })

  it('resultado é sempre inteiro', () => {
    const xp = calcularXPdoPedal(3.7, 3)
    expect(Number.isInteger(xp)).toBe(true)
  })
})

describe('calcularNivel', () => {
  it('0 XP = nível 1 Iniciante', () => {
    const r = calcularNivel(0)
    expect(r.nivel).toBe(1)
    expect(r.titulo).toBe('Iniciante')
  })

  it('3000 XP = nível 2 Amador', () => {
    const r = calcularNivel(3000)
    expect(r.nivel).toBe(2)
    expect(r.titulo).toBe('Amador')
  })

  it('150000 XP = nível 6 Lenda (máximo)', () => {
    const r = calcularNivel(150000)
    expect(r.nivel).toBe(6)
    expect(r.titulo).toBe('Lenda')
  })

  it('nível máximo tem progresso 100 e xpParaProximo 0', () => {
    const r = calcularNivel(999999)
    expect(r.progresso).toBe(100)
    expect(r.xpParaProximo).toBe(0)
  })

  it('progresso dentro do nível é calculado corretamente', () => {
    // nível 1: 0–3000 XP → 1500 XP = 50%
    const r = calcularNivel(1500)
    expect(r.nivel).toBe(1)
    expect(r.progresso).toBe(50)
  })

  it('xpParaProximo é a diferença para o próximo nível', () => {
    const r = calcularNivel(1500)
    expect(r.xpParaProximo).toBe(1500)
  })

  it('xpTotal é preservado no retorno', () => {
    expect(calcularNivel(1234).xpTotal).toBe(1234)
  })
})
