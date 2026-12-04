import { describe, expect, it } from 'vitest'
import { temaEfetivo } from './tema'

describe('temaEfetivo', () => {
  it('auto segue o sistema; escolha fixa ganha', () => {
    expect(temaEfetivo('auto', true)).toBe('noite')
    expect(temaEfetivo('auto', false)).toBe('dia')
    expect(temaEfetivo('dia', true)).toBe('dia')
    expect(temaEfetivo('noite', false)).toBe('noite')
  })
})
