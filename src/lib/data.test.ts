import { describe, expect, it } from 'vitest'
import { hojeLocal, saudacao } from './data'

describe('hojeLocal', () => {
  it('usa a data local com zeros à esquerda', () => {
    expect(hojeLocal(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('saudacao', () => {
  it('muda conforme a hora', () => {
    expect(saudacao(new Date(2026, 0, 1, 9))).toBe('Bom dia')
    expect(saudacao(new Date(2026, 0, 1, 15))).toBe('Boa tarde')
    expect(saudacao(new Date(2026, 0, 1, 21))).toBe('Boa noite')
  })
})
