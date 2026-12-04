import { describe, expect, it } from 'vitest'
import { banco } from '../data/banco'
import type { Quest, Registro, Sorteio } from '../types'
import { rngComSemente, sortear, subQuestsPendentes, type ContextoSorteio } from './sorteio'

const hoje = '2026-12-04'
const reg = (questId: string, data: string, subIndex?: number): Registro => ({
  id: `${questId}-${data}-${subIndex ?? ''}`, questId, subIndex, data, modo: 'normal', nota: 4, texto: '', fotos: [],
})
const ctx = (extra: Partial<ContextoSorteio> = {}): ContextoSorteio => ({
  hoje, quests: banco.quests, sorteios: [], registros: [], rng: rngComSemente(1), ...extra,
})
/** Sorteia muitas vezes e devolve os ids que saíram. */
function amostra(extra: Partial<ContextoSorteio>, n = 400): Set<string> {
  const rng = rngComSemente(42)
  const ids = new Set<string>()
  for (let i = 0; i < n; i++) {
    const r = sortear(ctx({ ...extra, rng }))
    if (r) ids.add(r.quest.id)
  }
  return ids
}

describe('sortear', () => {
  it('sorteia uma quest ativa', () => {
    const r = sortear(ctx())
    expect(r).not.toBeNull()
    expect(r!.afrouxados).toEqual([])
  })

  it('nunca sorteia quest desligada', () => {
    const quests = banco.quests.map((q) => (q.id === 'picnic' ? { ...q, ativa: false } : q))
    expect(amostra({ quests })).not.toContain('picnic')
  })

  it('respeita os filtros do dia', () => {
    const ids = amostra({ filtros: { tempoMax: 30, custoMax: 1, lugar: 'casa' } })
    expect(ids.size).toBeGreaterThan(0)
    for (const id of ids) {
      const q = banco.quests.find((x) => x.id === id)!
      expect(q.tempo_min).toBeLessThanOrEqual(30)
      expect(q.custo).toBe(1)
      expect(['casa', 'tanto-faz', 'qualquer']).toContain(q.lugar)
    }
  })

  it('energia baixa só traz quests de energia baixa', () => {
    for (const id of amostra({ filtros: { energia: 'baixa' } })) {
      expect(banco.quests.find((q) => q.id === id)!.energia).toBe('baixa')
    }
  })

  it('com chuva, quests de sol não saem', () => {
    for (const id of amostra({ chuva: true })) {
      expect(banco.quests.find((q) => q.id === id)!.clima).not.toBe('sol')
    }
  })

  it('não repete quest concluída nos últimos 14 dias, mas volta depois', () => {
    expect(amostra({ registros: [reg('picnic', '2026-11-25')] })).not.toContain('picnic')
    expect(amostra({ registros: [reg('picnic', '2026-11-19')] }, 2000)).toContain('picnic')
  })

  it('não repete quest pulada nos últimos 3 dias', () => {
    const sorteios: Sorteio[] = [{ data: '2026-12-02', questId: 'picnic', trocou: false, status: 'pulada' }]
    expect(amostra({ sorteios })).not.toContain('picnic')
  })

  it('exclui a carta que está sendo trocada', () => {
    expect(amostra({ excluir: ['picnic'] })).not.toContain('picnic')
  })

  it('afrouxa primeiro o tempo, depois o custo, quando nada sobra', () => {
    const quests: Quest[] = [{ ...banco.quests.find((q) => q.id === 'mini-padaria')!, tempo_min: 240, custo: 3 }]
    const r1 = sortear(ctx({ quests, filtros: { tempoMax: 30 } }))
    expect(r1?.afrouxados).toEqual(['tempoMax'])
    const r2 = sortear(ctx({ quests, filtros: { tempoMax: 30, custoMax: 1 } }))
    expect(r2?.afrouxados).toEqual(['tempoMax', 'custoMax'])
  })

  it('devolve null quando nenhuma quest pode sair', () => {
    const quests = banco.quests.map((q) => ({ ...q, ativa: false }))
    expect(sortear(ctx({ quests }))).toBeNull()
  })

  it('favorece categorias que não saíram nos últimos 5 sorteios', () => {
    const quests = banco.quests
      .filter((q) => ['picnic', 'carta-de-papel', 'turista-na-propria-cidade'].includes(q.id))
      .map((q) => (q.id === 'turista-na-propria-cidade' ? { ...q, ativa: false } : q))
    const sorteios: Sorteio[] = ['01', '02', '03'].map((d) => ({
      data: `2026-11-${d}`, questId: 'turista-na-propria-cidade', trocou: false, status: 'sorteada',
    }))
    const rng = rngComSemente(7)
    let social = 0
    for (let i = 0; i < 2000; i++) if (sortear(ctx({ quests, sorteios, rng }))!.quest.id === 'carta-de-papel') social++
    // pesos 1.5×1.3 contra 1×1.3 → ~60%
    expect(social / 2000).toBeGreaterThan(0.55)
    expect(social / 2000).toBeLessThan(0.65)
  })
})

describe('campanhas (sub-quests)', () => {
  const musical = banco.quests.find((q) => q.id === 'desafio-musical')!

  it('sorteia uma sub-quest ainda não feita', () => {
    const registros = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => reg('desafio-musical', '2026-12-01', i))
    const r = sortear(ctx({ quests: [musical], registros }))
    expect(r?.subIndex).toBe(8)
  })

  it('a regra dos 14 dias vale por sub-quest: a campanha continua no sorteio', () => {
    const registros = [reg('desafio-musical', '2026-12-03', 0)]
    expect(sortear(ctx({ quests: [musical], registros }))).not.toBeNull()
    expect(subQuestsPendentes(musical, registros)).toHaveLength(8)
  })

  it('campanha completa volta a seguir a regra dos 14 dias', () => {
    const registros = musical.sub_quests.map((_, i) => reg('desafio-musical', '2026-12-01', i))
    expect(sortear(ctx({ quests: [musical], registros }))).toBeNull()
  })
})
