import { useLiveQuery } from 'dexie-react-hooks'
import { SeloMedalhao } from '../components/SeloMedalhao'
import { banco } from '../data/banco'
import { db } from '../db'
import { progressoSelo } from '../logic/selos'

export function Selos() {
  const registros = useLiveQuery(() => db.registros.toArray(), [])
  const quests = useLiveQuery(() => db.quests.toArray(), [])
  const ganhos = useLiveQuery(async () => new Map((await db.selos.toArray()).map((s) => [s.seloId, s.data])), [])
  if (!registros || !quests || !ganhos) return <p className="carregando">Abrindo o relicário…</p>

  const ctx = { registros, quests }
  return (
    <>
      <header className="titulo-tela">
        <h1>Selos</h1>
        <p className="sub">
          {ganhos.size} de {banco.selos.length} conquistados
        </p>
      </header>
      <ul className="grade-selos">
        {banco.selos.map((s) => {
          const data = ganhos.get(s.id)
          const p = progressoSelo(s.id, ctx)
          return (
            <li key={s.id} className={`selo${data ? ' ganho' : ''}`}>
              <SeloMedalhao id={s.id} ganho={!!data} />
              <h2>{s.nome}</h2>
              <p className="selo-regra">{s.regra}</p>
              {data ? (
                <p className="selo-data">✦ {data.split('-').reverse().join('/')}</p>
              ) : (
                <p className="selo-progresso">
                  {Math.min(p.atual, p.meta)}/{p.meta}
                </p>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
