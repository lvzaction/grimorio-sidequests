import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { banco } from '../data/banco'
import { db } from '../db'
import { hojeLocal } from '../lib/data'
import { href } from '../lib/rota'
import { selosGanhos } from '../logic/selos'
import { SeloMedalhao } from './SeloMedalhao'

/** Observa o diário: quando um selo novo é conquistado, guarda e mostra o carimbo. */
export function VigiaSelos() {
  const registros = useLiveQuery(() => db.registros.toArray(), [])
  const quests = useLiveQuery(() => db.quests.toArray(), [])
  const guardados = useLiveQuery(() => db.selos.toArray(), [])
  const [fila, setFila] = useState<string[]>([])

  useEffect(() => {
    if (!registros || !quests || !guardados) return
    const ja = new Set(guardados.map((s) => s.seloId))
    const novos = selosGanhos({ registros, quests }).filter((id) => !ja.has(id))
    if (novos.length === 0) return
    const hoje = hojeLocal()
    db.selos.bulkPut(novos.map((seloId) => ({ seloId, data: hoje })))
    setFila((f) => [...f, ...novos.filter((id) => !f.includes(id))])
  }, [registros, quests, guardados])

  const atual = fila[0]
  if (!atual) return null
  const selo = banco.selos.find((s) => s.id === atual)
  const fechar = () => setFila((f) => f.slice(1))

  return (
    <div className="selo-novo-fundo" role="dialog" aria-modal="true" aria-labelledby="selo-novo-nome">
      <div className="selo-novo">
        <p className="rotulo">◆ Selo conquistado</p>
        <div className="selo-novo-medalhao">
          <SeloMedalhao id={atual} ganho grande />
        </div>
        <h2 id="selo-novo-nome">{selo?.nome}</h2>
        <p className="selo-regra">{selo?.regra}</p>
        <div className="fila-botoes">
          <button className="botao" onClick={fechar} autoFocus>
            Guardar
          </button>
          <a className="botao-texto" href={href('selos')} onClick={fechar}>
            Ver selos
          </a>
        </div>
      </div>
    </div>
  )
}
