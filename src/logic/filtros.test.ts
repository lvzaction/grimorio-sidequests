import { describe, expect, it } from 'vitest'
import { alternar, contarFiltros, mensagemAfrouxados } from './filtros'

describe('filtros do dia', () => {
  it('alternar liga e desliga', () => {
    const a = alternar({}, 'energia', 'baixa')
    expect(a).toEqual({ energia: 'baixa' })
    expect(alternar(a, 'energia', 'baixa')).toEqual({})
    expect(alternar(a, 'energia', 'alta')).toEqual({ energia: 'alta' })
    expect(alternar({ tempoMax: 30 }, 'tempoMax', undefined)).toEqual({})
  })
  it('conta só os ligados', () => {
    expect(contarFiltros({ tempoMax: 30, lugar: 'casa' })).toBe(2)
    expect(contarFiltros({})).toBe(0)
  })
  it('explica o que foi solto', () => {
    expect(mensagemAfrouxados([])).toBeNull()
    expect(mensagemAfrouxados(['tempoMax'])).toBe('Nenhum feitiço cabia em todos os filtros, então soltei o tempo.')
    expect(mensagemAfrouxados(['tempoMax', 'custoMax', 'lugar'])).toContain('o tempo, o custo e o lugar')
  })
})
