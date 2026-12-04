import type { Clima } from '../logic/clima'

export type EstadoClima = { tipo: 'desligado' } | { tipo: 'buscando' } | { tipo: 'ok'; clima: Clima } | { tipo: 'erro'; msg: string }

export function ClimaSelo({ estado }: { estado: EstadoClima }) {
  if (estado.tipo === 'desligado') return null
  let texto: string
  if (estado.tipo === 'buscando') texto = 'Lendo o céu…'
  else if (estado.tipo === 'erro') texto = estado.msg
  else {
    const t = estado.clima.temperatura !== undefined ? `${Math.round(estado.clima.temperatura)}° · ` : ''
    texto = estado.clima.chuva ? `☂ ${t}dia de chuva: quests de sol ficam pra depois` : `☼ ${t}sem chuva à vista`
  }
  return (
    <p className={`clima-selo${estado.tipo === 'ok' && estado.clima.chuva ? ' chuva' : ''}`} role="status">
      {texto}
    </p>
  )
}
