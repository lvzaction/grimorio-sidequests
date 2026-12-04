import { describe, expect, it } from 'vitest'
import type { Sorteio } from '../types'
import { estadoDoDia, sorteiosVencidos } from './dia'
import { diasEntre, somarDias } from './datas'

const s = (data: string, status: Sorteio['status'], aceitaEm?: string): Sorteio => ({
  data, questId: 'picnic', trocou: false, status, aceitaEm,
})

describe('datas', () => {
  it('conta dias atravessando meses e anos', () => {
    expect(diasEntre('2026-12-30', '2027-01-02')).toBe(3)
    expect(somarDias('2026-02-28', 1)).toBe('2026-03-01')
  })
})

describe('estadoDoDia', () => {
  it('sem nada, pede sorteio', () => {
    expect(estadoDoDia('2026-12-04', []).tipo).toBe('nada')
  })

  it('reabrir no mesmo dia mostra a mesma carta', () => {
    const e = estadoDoDia('2026-12-04', [s('2026-12-04', 'sorteada')])
    expect(e).toMatchObject({ tipo: 'hoje', sorteio: { questId: 'picnic' } })
  })

  it('quest aceita fica aberta por 3 dias', () => {
    const aceita = s('2026-12-02', 'aceita', '2026-12-02')
    expect(estadoDoDia('2026-12-03', [aceita])).toMatchObject({ tipo: 'em-andamento', dia: 2 })
    expect(estadoDoDia('2026-12-04', [aceita])).toMatchObject({ tipo: 'em-andamento', dia: 3 })
    expect(estadoDoDia('2026-12-05', [aceita]).tipo).toBe('nada')
  })

  it('carta sorteada e não aceita não passa para o dia seguinte', () => {
    expect(estadoDoDia('2026-12-05', [s('2026-12-04', 'sorteada')]).tipo).toBe('nada')
  })
})

describe('sorteiosVencidos', () => {
  it('marca como vencida só a aceita depois de 3 dias', () => {
    const lista = [s('2026-12-01', 'aceita', '2026-12-01'), s('2026-12-03', 'aceita', '2026-12-03'), s('2026-11-20', 'concluida')]
    expect(sorteiosVencidos('2026-12-04', lista).map((x) => x.data)).toEqual(['2026-12-01'])
  })
})
