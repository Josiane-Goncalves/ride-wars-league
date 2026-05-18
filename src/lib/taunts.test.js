import { describe, it, expect } from 'vitest'
import { MENSAGENS_PROVOCACAO, getMensagemById } from './taunts'

describe('MENSAGENS_PROVOCACAO', () => {
  it('tem pelo menos 5 mensagens', () => {
    expect(MENSAGENS_PROVOCACAO.length).toBeGreaterThanOrEqual(5)
  })

  it('cada mensagem tem id e texto', () => {
    for (const m of MENSAGENS_PROVOCACAO) {
      expect(typeof m.id).toBe('string')
      expect(m.id.length).toBeGreaterThan(0)
      expect(typeof m.texto).toBe('string')
      expect(m.texto.length).toBeGreaterThan(0)
    }
  })

  it('ids são únicos', () => {
    const ids = MENSAGENS_PROVOCACAO.map(m => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('getMensagemById', () => {
  it('retorna a mensagem correta pelo id', () => {
    const m = getMensagemById('po')
    expect(m.id).toBe('po')
  })

  it('retorna a primeira mensagem para id inexistente', () => {
    const m = getMensagemById('nao_existe')
    expect(m).toBe(MENSAGENS_PROVOCACAO[0])
  })

  it('retorna a primeira mensagem para id vazio', () => {
    const m = getMensagemById('')
    expect(m).toBe(MENSAGENS_PROVOCACAO[0])
  })
})
