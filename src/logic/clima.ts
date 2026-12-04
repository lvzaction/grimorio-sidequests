/** Códigos WMO de garoa, chuva, neve derretida, pancadas e trovoada. */
const CODIGOS_CHUVA = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99])
/** A partir dessa chance de chuva no dia, o app trata como dia chuvoso. */
export const CHANCE_CHUVA_MIN = 60

export type Clima = {
  chuva: boolean
  temperatura?: number
  codigo?: number
  chance?: number
  /** epoch ms de quando foi consultado */
  em: number
}

type RespostaOpenMeteo = {
  current?: { temperature_2m?: number; precipitation?: number; weather_code?: number }
  daily?: { precipitation_probability_max?: (number | null)[] }
}

export function interpretarClima(r: RespostaOpenMeteo, em: number): Clima {
  const codigo = r.current?.weather_code
  const chance = r.daily?.precipitation_probability_max?.[0] ?? undefined
  const chuva =
    (codigo !== undefined && CODIGOS_CHUVA.has(codigo)) ||
    (r.current?.precipitation ?? 0) >= 0.2 ||
    (chance ?? 0) >= CHANCE_CHUVA_MIN
  return { chuva, temperatura: r.current?.temperature_2m, codigo, chance: chance ?? undefined, em }
}

/** Arredonda a posição para ~1 km: é o suficiente para o clima e revela menos. */
export function urlOpenMeteo(lat: number, lon: number): string {
  const p = new URLSearchParams({
    latitude: lat.toFixed(2),
    longitude: lon.toFixed(2),
    current: 'temperature_2m,precipitation,weather_code',
    daily: 'precipitation_probability_max',
    forecast_days: '1',
    timezone: 'auto',
  })
  return `https://api.open-meteo.com/v1/forecast?${p}`
}

export const VALIDADE_CLIMA_MS = 60 * 60 * 1000

export function climaVelho(c: Clima | undefined, agora: number): boolean {
  return !c || agora - c.em > VALIDADE_CLIMA_MS
}
