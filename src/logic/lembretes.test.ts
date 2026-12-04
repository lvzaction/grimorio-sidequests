import { describe, expect, it } from 'vitest'
import type { Sorteio } from '../types'
import { lembreteDoDia, precisaBackup } from './lembretes'

const s = (status: Sorteio['status']): Sorteio => ({ data: '2026-12-04', questId: 'x', trocou: false, status })

describe('lembreteDoDia', () => {
  it('quest em andamento de outro dia', () => {
    expect(lembreteDoDia({ tipo: 'em-andamento', sorteio: s('aceita'), dia: 2 }, 9, 'Feira')).toBe('“Feira” segue aberta: dia 2 de 3.')
    expect(lembreteDoDia({ tipo: 'em-andamento', sorteio: s('aceita'), dia: 3 }, 9, 'Feira')).toMatch(/^Último dia de “Feira”/)
  })
  it('carta não virada só à noite', () => {
    expect(lembreteDoDia({ tipo: 'nada' }, 17, undefined)).toBeNull()
    expect(lembreteDoDia({ tipo: 'nada' }, 18, undefined)).toBe('A carta de hoje ainda está virada.')
  })
  it('aceita hoje lembra a partir das 20h; outros estados ficam quietos', () => {
    expect(lembreteDoDia({ tipo: 'hoje', sorteio: s('aceita') }, 19)).toBeNull()
    expect(lembreteDoDia({ tipo: 'hoje', sorteio: s('aceita') }, 20)).toMatch(/segue aberta/)
    expect(lembreteDoDia({ tipo: 'hoje', sorteio: s('sorteada') }, 22)).toBeNull()
    expect(lembreteDoDia({ tipo: 'hoje', sorteio: s('concluida') }, 22)).toBeNull()
  })
})

describe('precisaBackup', () => {
  const hoje = '2026-12-04'
  it('sem registros nunca pede', () => expect(precisaBackup({ hoje, temRegistros: false })).toBe(false))
  it('nunca fez backup pede', () => expect(precisaBackup({ hoje, temRegistros: true })).toBe(true))
  it('pede depois de 30 dias', () => {
    expect(precisaBackup({ hoje, ultimo: '2026-11-05', temRegistros: true })).toBe(false)
    expect(precisaBackup({ hoje, ultimo: '2026-11-04', temRegistros: true })).toBe(true)
  })
  it('"agora não" cala por 7 dias', () => {
    expect(precisaBackup({ hoje, adiado: '2026-11-28', temRegistros: true })).toBe(false)
    expect(precisaBackup({ hoje, adiado: '2026-11-27', temRegistros: true })).toBe(true)
  })
})
