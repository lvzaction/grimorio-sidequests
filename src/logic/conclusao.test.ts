import { describe, expect, it } from 'vitest'
import type { Sorteio } from '../types'
import { reduzirDimensoes, sorteioDaQuest } from './conclusao'

const hoje = '2026-12-04'
const s = (data: string, questId: string, status: Sorteio['status'], aceitaEm?: string): Sorteio => ({
  data, questId, trocou: false, status, aceitaEm,
})

describe('sorteioDaQuest', () => {
  it('acha a carta de hoje da mesma quest', () => {
    expect(sorteioDaQuest(hoje, [s(hoje, 'picnic', 'aceita', hoje)], 'picnic')?.data).toBe(hoje)
  })
  it('acha a quest aceita ainda aberta de dias atrás', () => {
    expect(sorteioDaQuest(hoje, [s('2026-12-03', 'picnic', 'aceita', '2026-12-03')], 'picnic')?.data).toBe('2026-12-03')
  })
  it('quest avulsa não mexe no sorteio do dia', () => {
    expect(sorteioDaQuest(hoje, [s(hoje, 'picnic', 'aceita', hoje)], 'carta-de-papel')).toBeUndefined()
  })
  it('não conclui duas vezes', () => {
    expect(sorteioDaQuest(hoje, [s(hoje, 'picnic', 'concluida')], 'picnic')).toBeUndefined()
  })
})

describe('reduzirDimensoes', () => {
  it('reduz pelo lado maior mantendo a proporção', () => {
    expect(reduzirDimensoes(4000, 3000)).toEqual({ largura: 1600, altura: 1200 })
    expect(reduzirDimensoes(3000, 4000)).toEqual({ largura: 1200, altura: 1600 })
  })
  it('não aumenta foto pequena', () => {
    expect(reduzirDimensoes(800, 600)).toEqual({ largura: 800, altura: 600 })
  })
})
