import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Foto } from '../components/Foto'
import { IconeCategoria } from '../components/Icones'
import { Moldura } from '../components/Moldura'
import { ORDEM_CATEGORIAS, nomeCategoria } from '../data/banco'
import { db } from '../db'
import { href } from '../lib/rota'
import type { CategoriaId, Quest, Registro } from '../types'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MODO = { facil: 'modo fácil', normal: 'modo normal', hard: 'modo hard' }

export function Diario() {
  const registros = useLiveQuery(() => db.registros.orderBy('data').reverse().toArray(), [])
  const quests = useLiveQuery(async () => new Map((await db.quests.toArray()).map((q) => [q.id, q])), [])
  const [filtro, setFiltro] = useState<CategoriaId | null>(null)

  if (!registros || !quests) return <p className="carregando">Abrindo o diário…</p>

  const comQuest = registros.filter((r) => quests.has(r.questId))
  const presentes = ORDEM_CATEGORIAS.filter((c) => comQuest.some((r) => quests.get(r.questId)!.categoria === c))
  const lista = filtro ? comQuest.filter((r) => quests.get(r.questId)!.categoria === filtro) : comQuest

  return (
    <>
      <header className="titulo-tela">
        <h1>Diário</h1>
        <p className="sub">
          {comQuest.length} {comQuest.length === 1 ? 'página escrita' : 'páginas escritas'}
        </p>
      </header>

      {comQuest.length === 0 ? (
        <Moldura>
          <p className="rotulo">◆ Páginas em branco</p>
          <h2>Nenhuma quest selada ainda.</h2>
          <p>Quando concluir uma, ela aparece aqui com a sua nota e as fotos.</p>
          <a className="botao" href={href('inicio')}>
            Ver a carta do dia
          </a>
        </Moldura>
      ) : (
        <>
          {presentes.length > 1 && (
            <div className="chips-filtro" role="group" aria-label="Filtrar por categoria">
              <button aria-pressed={filtro === null} onClick={() => setFiltro(null)}>
                Todas
              </button>
              {presentes.map((c) => (
                <button key={c} aria-pressed={filtro === c} onClick={() => setFiltro(filtro === c ? null : c)}>
                  {nomeCategoria(c)}
                </button>
              ))}
            </div>
          )}
          <ol className="linha-tempo">
            {lista.map((r) => (
              <Entrada key={r.id} r={r} q={quests.get(r.questId)!} />
            ))}
          </ol>
        </>
      )}
    </>
  )
}

function Entrada({ r, q }: { r: Registro; q: Quest }) {
  const [, mes, dia] = r.data.split('-')
  const sub = r.subIndex !== undefined ? q.sub_quests[r.subIndex] : undefined

  async function apagar() {
    if (window.confirm(`Apagar o registro de “${q.titulo}” de ${dia}/${mes}? As fotos dele também somem.`)) {
      await db.registros.delete(r.id)
    }
  }

  return (
    <li className="entrada">
      <div className="entrada-data" aria-label={`${dia}/${mes}`}>
        <span className="entrada-dia">{Number(dia)}</span>
        <span className="entrada-mes">{MESES[Number(mes) - 1]}</span>
      </div>
      <details className="entrada-carta">
        <summary>
          {r.fotos[0] ? (
            <Foto blob={r.fotos[0]} alt="" className="entrada-capa" />
          ) : (
            <span className="entrada-capa entrada-capa-vazia">
              <IconeCategoria id={q.categoria} />
            </span>
          )}
          <span className="entrada-corpo">
            <span className="entrada-cat">{nomeCategoria(q.categoria)}</span>
            <span className="entrada-titulo">{q.titulo}</span>
            {sub && <span className="entrada-sub">{sub}</span>}
            <span className="entrada-meta">
              <span className="entrada-nota" aria-label={`nota ${r.nota} de 5`}>
                {'◆'.repeat(r.nota)}
                <span className="apagada">{'◆'.repeat(5 - r.nota)}</span>
              </span>{' '}
              · {MODO[r.modo]}
            </span>
          </span>
        </summary>
        <div className="entrada-detalhe">
          {q.registro && r.texto && <p className="entrada-pergunta">{q.registro}</p>}
          {r.texto ? <p className="entrada-texto">{r.texto}</p> : <p className="entrada-pergunta">Sem anotação.</p>}
          {r.fotos.length > 0 && (
            <div className="entrada-fotos">
              {r.fotos.map((f, i) => (
                <Foto key={i} blob={f} alt={`Foto ${i + 1} de ${q.titulo}`} />
              ))}
            </div>
          )}
          <div className="entrada-acoes">
            <a href={href('quest', q.id)}>Ver ficha</a>
            <button className="botao-texto" onClick={apagar}>
              Apagar registro
            </button>
          </div>
        </div>
      </details>
    </li>
  )
}
