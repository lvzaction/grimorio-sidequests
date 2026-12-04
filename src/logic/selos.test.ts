import { describe, expect, it } from 'vitest'
import { banco } from '../data/banco'
import type { Quest, Registro } from '../types'
import { REGRAS_SELOS, progressoSelo, selosGanhos } from './selos'

let n = 0
const reg = (questId: string, extra: Partial<Registro> = {}): Registro => ({
  id: String(n++), questId, data: '2026-12-04', modo: 'normal', nota: 4, texto: '', fotos: [], ...extra,
})
const ctx = (registros: Registro[], quests: Quest[] = banco.quests) => ({ registros, quests })

describe('selos', () => {
  it('existe uma regra para cada selo do quests.json', () => {
    expect(Object.keys(REGRAS_SELOS).sort()).toEqual(banco.selos.map((s) => s.id).sort())
  })

  it('começa sem nenhum selo', () => {
    expect(selosGanhos(ctx([]))).toEqual([])
  })

  it('Primeira Tinta: 1 quest', () => {
    expect(selosGanhos(ctx([reg('picnic')]))).toContain('primeira-quest')
  })

  it('Sete Noites: 7 dias seguidos', () => {
    const seis = ['01', '02', '03', '04', '05', '06'].map((d) => reg('picnic', { data: `2026-12-${d}` }))
    expect(progressoSelo('sete-noites', ctx(seis))).toEqual({ atual: 6, meta: 7 })
    expect(selosGanhos(ctx([...seis, reg('picnic', { data: '2026-12-07' })]))).toContain('sete-noites')
  })

  it('Cartógrafa: 5 de Rua & Sol', () => {
    const regs = Array.from({ length: 5 }, () => reg('feira-livre'))
    expect(selosGanhos(ctx(regs.slice(0, 4)))).not.toContain('explorer')
    expect(selosGanhos(ctx(regs))).toContain('explorer')
  })

  it('Círculo Aceso: 5 quests com social ≥ 4', () => {
    // picnic tem social 5; carta-de-papel tem social 3 e não conta
    const regs = [...Array.from({ length: 4 }, () => reg('picnic')), reg('carta-de-papel')]
    expect(progressoSelo('social', ctx(regs)).atual).toBe(4)
    expect(selosGanhos(ctx([...regs, reg('noite-de-jogos')]))).toContain('social')
  })

  it('Modo Hard: 3 no modo hard', () => {
    const regs = Array.from({ length: 3 }, () => reg('picnic', { modo: 'hard' }))
    expect(selosGanhos(ctx(regs))).toContain('hard')
    expect(selosGanhos(ctx(regs.slice(1)))).not.toContain('hard')
  })

  it('Grimório Completo: 1 de cada categoria', () => {
    const umaDeCada = Object.keys(banco.categorias).map((c) => reg(banco.quests.find((q) => q.categoria === c)!.id))
    expect(selosGanhos(ctx(umaDeCada.slice(1)))).not.toContain('todas-cats')
    expect(selosGanhos(ctx(umaDeCada))).toContain('todas-cats')
  })

  it('Ouvido de Ouro: as 9 do Desafio Musical, sem contar repetidas', () => {
    const oito = Array.from({ length: 8 }, (_, i) => reg('desafio-musical', { subIndex: i }))
    expect(selosGanhos(ctx([...oito, reg('desafio-musical', { subIndex: 0 })]))).not.toContain('campanha-musical')
    expect(selosGanhos(ctx([...oito, reg('desafio-musical', { subIndex: 8 })]))).toContain('campanha-musical')
  })

  it('Autora: 3 quests próprias', () => {
    const minhas = [1, 2, 3].map((i) => ({ ...banco.quests[0], id: `minha-${i}`, origem: 'minha' as const }))
    expect(selosGanhos(ctx([], [...banco.quests, ...minhas.slice(0, 2)]))).not.toContain('criadora')
    expect(selosGanhos(ctx([], [...banco.quests, ...minhas]))).toContain('criadora')
  })
})
