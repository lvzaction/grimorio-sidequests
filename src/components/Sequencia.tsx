import { melhorSequencia, sequenciaAtual, sequenciaQuebrou, ultimosSeteDias } from '../logic/sequencia'
import type { Registro } from '../types'

export function Sequencia({ hoje, registros }: { hoje: string; registros: Registro[] }) {
  const n = sequenciaAtual(hoje, registros)
  const semana = ultimosSeteDias(hoje, registros)
  const melhor = melhorSequencia(registros)

  let texto: React.ReactNode
  if (n > 0) texto = <>{n === 1 ? 'noite de tinta' : 'noites seguidas de tinta'}</>
  else if (sequenciaQuebrou(hoje, registros)) texto = 'A tinta descansou. Hoje é um bom dia pra recomeçar.'
  else texto = 'A primeira noite de tinta começa quando você quiser.'

  return (
    <section className="sequencia" aria-label="Sequência de dias">
      <p className="sequencia-texto">
        {n > 0 && <span className="sequencia-num">{n}</span>} {texto}
        {melhor > n && melhor > 1 && <span className="sequencia-melhor">melhor: {melhor}</span>}
      </p>
      <ol className="sequencia-losangos" aria-label="Últimos 7 dias">
        {semana.map((feito, i) => (
          <li key={i} className={feito ? 'feito' : ''} aria-label={`${i === 6 ? 'hoje' : `${6 - i} dias atrás`}: ${feito ? 'com quest' : 'sem quest'}`} />
        ))}
      </ol>
    </section>
  )
}
