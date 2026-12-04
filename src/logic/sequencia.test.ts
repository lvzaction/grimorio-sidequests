import { describe, expect, it } from 'vitest'
import type { Registro } from '../types'
import { melhorSequencia, sequenciaAtual, sequenciaQuebrou, ultimosSeteDias } from './sequencia'

const r = (data: string): Registro => ({ id: data + Math.random(), questId: 'x', data, modo: 'normal', nota: 3, texto: '', fotos: [] })
const hoje = '2026-12-04'

describe('sequência', () => {
  it('conta dias seguidos até hoje', () => {
    expect(sequenciaAtual(hoje, ['2026-12-02', '2026-12-03', '2026-12-04'].map(r))).toBe(3)
  })
  it('ontem ainda vale enquanto hoje não acabou', () => {
    expect(sequenciaAtual(hoje, ['2026-12-02', '2026-12-03'].map(r))).toBe(2)
  })
  it('um dia sem quest quebra a sequência', () => {
    const regs = ['2026-12-01', '2026-12-02'].map(r)
    expect(sequenciaAtual(hoje, regs)).toBe(0)
    expect(sequenciaQuebrou(hoje, regs)).toBe(true)
    expect(sequenciaQuebrou(hoje, [])).toBe(false)
  })
  it('duas quests no mesmo dia contam um dia só', () => {
    expect(sequenciaAtual(hoje, ['2026-12-04', '2026-12-04'].map(r))).toBe(1)
  })
  it('melhor sequência atravessa a virada do mês', () => {
    const regs = ['2026-11-10', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-03'].map(r)
    expect(melhorSequencia(regs)).toBe(3)
  })
  it('últimos 7 dias, do mais antigo até hoje', () => {
    expect(ultimosSeteDias(hoje, ['2026-11-28', '2026-12-04'].map(r))).toEqual([true, false, false, false, false, false, true])
  })
})
