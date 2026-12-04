import { describe, expect, it } from 'vitest'
import { climaVelho, interpretarClima, urlOpenMeteo } from './clima'

describe('clima', () => {
  it('céu limpo e pouca chance de chuva não é chuva', () => {
    const c = interpretarClima({ current: { weather_code: 1, precipitation: 0, temperature_2m: 28 }, daily: { precipitation_probability_max: [10] } }, 0)
    expect(c).toMatchObject({ chuva: false, temperatura: 28, chance: 10 })
  })
  it('código de chuva agora é chuva', () => {
    expect(interpretarClima({ current: { weather_code: 63 } }, 0).chuva).toBe(true)
    expect(interpretarClima({ current: { weather_code: 95 } }, 0).chuva).toBe(true)
  })
  it('chance alta no dia conta como chuva', () => {
    expect(interpretarClima({ current: { weather_code: 3 }, daily: { precipitation_probability_max: [70] } }, 0).chuva).toBe(true)
  })
  it('chance nula não quebra', () => {
    expect(interpretarClima({ daily: { precipitation_probability_max: [null] } }, 0).chuva).toBe(false)
  })
  it('a URL arredonda a posição para 2 casas', () => {
    const u = new URL(urlOpenMeteo(-12.971234, -38.501678))
    expect(u.searchParams.get('latitude')).toBe('-12.97')
    expect(u.searchParams.get('longitude')).toBe('-38.50')
  })
  it('consulta vale por 1 hora', () => {
    expect(climaVelho(undefined, 0)).toBe(true)
    expect(climaVelho({ chuva: false, em: 0 }, 59 * 60_000)).toBe(false)
    expect(climaVelho({ chuva: false, em: 0 }, 61 * 60_000)).toBe(true)
  })
})
