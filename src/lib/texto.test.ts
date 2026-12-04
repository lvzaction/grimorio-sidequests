import { describe, expect, it } from 'vitest'
import { banco } from '../data/banco'
import { buscarQuests, formatarTempo } from './texto'

describe('buscarQuests', () => {
  it('ignora acento e maiúscula', () => {
    const r = buscarQuests(banco.quests, 'CERAMICA')
    expect(r.map((q) => q.id)).toContain('pintura-ceramica')
  })
  it('procura também nas tags', () => {
    expect(buscarQuests(banco.quests, 'letterboxd').map((q) => q.id)).toEqual(['filme-de-um-pais-inedito'])
  })
  it('termo vazio devolve tudo', () => {
    expect(buscarQuests(banco.quests, '  ')).toHaveLength(58)
  })
})

describe('formatarTempo', () => {
  it('formata minutos, horas e dia inteiro', () => {
    expect(formatarTempo(20)).toBe('20 min')
    expect(formatarTempo(120)).toBe('2h')
    expect(formatarTempo(150)).toBe('2h30')
    expect(formatarTempo(1440)).toBe('o dia todo')
  })
})
