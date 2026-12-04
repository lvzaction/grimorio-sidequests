import { gravarMeta, lerMeta } from '../db'
import { climaVelho, interpretarClima, urlOpenMeteo, type Clima } from '../logic/clima'

export type Config = { climaLigado: boolean }
export const CONFIG_PADRAO: Config = { climaLigado: false }

function posicao(): Promise<GeolocationPosition> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('sem geolocalização'))
    navigator.geolocation.getCurrentPosition(res, rej, { maximumAge: 6 * 60 * 60 * 1000, timeout: 15_000, enableHighAccuracy: false })
  })
}

/**
 * Clima de agora, guardado por 1 hora. A posição não é salva: só vai, arredondada,
 * para o Open-Meteo (gratuito, sem chave e sem conta).
 */
export async function obterClima(forcar = false): Promise<Clima> {
  const guardado = await lerMeta<Clima>('clima')
  if (!forcar && guardado && !climaVelho(guardado, Date.now())) return guardado
  const pos = await posicao()
  const resp = await fetch(urlOpenMeteo(pos.coords.latitude, pos.coords.longitude))
  if (!resp.ok) throw new Error(`Open-Meteo respondeu ${resp.status}`)
  const clima = interpretarClima(await resp.json(), Date.now())
  await gravarMeta('clima', clima)
  return clima
}
