import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { IconeCategoria } from '../components/Icones'
import { Estrelinhas } from '../components/Moldura'
import { ORDEM_CATEGORIAS, nomeCategoria, numeralCategoria } from '../data/banco'
import { db } from '../db'
import { href } from '../lib/rota'
import { buscarQuests, formatarTempo } from '../lib/texto'
import type { CategoriaId, Quest } from '../types'

export function Tomos({ categoria }: { categoria?: string }) {
  const quests = useLiveQuery(() => db.quests.toArray(), [])
  const feitas = useLiveQuery(async () => new Set((await db.registros.toArray()).map((r) => r.questId)), [])
  const [termo, setTermo] = useState('')

  const porCategoria = useMemo(() => {
    const m = new Map<CategoriaId, Quest[]>()
    for (const id of ORDEM_CATEGORIAS) m.set(id, [])
    for (const q of quests ?? []) m.get(q.categoria)?.push(q)
    return m
  }, [quests])

  if (!quests || !feitas) return <p className="carregando">Abrindo o grimório…</p>

  const cat = ORDEM_CATEGORIAS.find((c) => c === categoria)
  if (cat) return <TomoAberto id={cat} quests={porCategoria.get(cat)!} feitas={feitas} />

  const resultado = termo.trim() ? buscarQuests(quests, termo) : null

  return (
    <>
      <header className="titulo-tela">
        <h1>Seus Tomos</h1>
        <p className="sub">{quests.length} feitiços · 12 tomos</p>
      </header>
      <div className="tomos-acoes">
        <a className="botao" href={href('nova')}>
          + Nova quest
        </a>
      </div>
      <label className="busca">
        <span className="sr-only">Buscar quest</span>
        <input type="search" placeholder="Buscar feitiço, tag…" value={termo} onChange={(e) => setTermo(e.target.value)} />
      </label>

      {resultado ? (
        resultado.length ? (
          <ul className="lista-quests">
            {resultado.map((q) => (
              <QuestLinha key={q.id} q={q} feita={feitas.has(q.id)} mostrarTomo />
            ))}
          </ul>
        ) : (
          <p className="vazio">Nenhum feitiço com “{termo}”.</p>
        )
      ) : (
        <div className="grade-tomos">
          {ORDEM_CATEGORIAS.map((id) => {
            const lista = porCategoria.get(id)!
            const n = lista.filter((q) => feitas.has(q.id)).length
            return (
              <a key={id} className="tomo" href={href('tomos', id)}>
                <IconeCategoria id={id} className="tomo-icone" />
                <span className="tomo-num">Tomo {numeralCategoria(id)}</span>
                <span className="tomo-nome">{nomeCategoria(id)}</span>
                <Progresso feitos={n} total={lista.length} />
              </a>
            )
          })}
        </div>
      )}
    </>
  )
}

function Progresso({ feitos, total }: { feitos: number; total: number }) {
  return (
    <span className="progresso" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={feitos}>
      <span className="progresso-barra">
        <span style={{ width: `${total ? (feitos / total) * 100 : 0}%` }} />
      </span>
      <span className="progresso-num">
        {feitos}/{total}
      </span>
    </span>
  )
}

function TomoAberto({ id, quests, feitas }: { id: CategoriaId; quests: Quest[]; feitas: Set<string> }) {
  const n = quests.filter((q) => feitas.has(q.id)).length
  return (
    <>
      <a className="voltar" href={href('tomos')}>
        ← Todos os tomos
      </a>
      <header className="tomo-cabecalho">
        <IconeCategoria id={id} className="tomo-cabecalho-icone" />
        <div>
          <p className="rotulo">Tomo {numeralCategoria(id)}</p>
          <h1>{nomeCategoria(id)}</h1>
          <Progresso feitos={n} total={quests.length} />
        </div>
      </header>
      <ul className="lista-quests">
        {quests.map((q) => (
          <QuestLinha key={q.id} q={q} feita={feitas.has(q.id)} />
        ))}
      </ul>
    </>
  )
}

function QuestLinha({ q, feita, mostrarTomo }: { q: Quest; feita: boolean; mostrarTomo?: boolean }) {
  const ativa = q.ativa !== false
  return (
    <li className={`quest-linha${ativa ? '' : ' desligada'}`}>
      <details>
        <summary>
          <span className="quest-titulo">
            {feita && <span className="selo-feita" title="Já feita">✦ </span>}
            {q.titulo}
          </span>
          <span className="quest-meta">
            {mostrarTomo && <>{nomeCategoria(q.categoria)} · </>}
            {formatarTempo(q.tempo_min)}
            {q.sub_quests.length > 0 && <> · campanha de {q.sub_quests.length}</>}
            {q.origem === 'minha' && <span className="selo-minha"> · sua</span>}
          </span>
        </summary>
        <p className="quest-desc">{q.descricao}</p>
        <a className="quest-ficha" href={href('quest', q.id)}>
          Abrir ficha →
        </a>
        <div className="quest-estrelas">
          <Estrelinhas rotulo="Custo" valor={q.custo} />
          <Estrelinhas rotulo="Social" valor={q.social} />
          <Estrelinhas rotulo="Dific." valor={q.dificuldade} />
        </div>
      </details>
      <label className="chave" title={ativa ? 'Entra no sorteio' : 'Fora do sorteio'}>
        <input type="checkbox" checked={ativa} onChange={(e) => db.quests.update(q.id, { ativa: e.target.checked })} />
        <span className="sr-only">{ativa ? `Tirar ${q.titulo} do sorteio` : `Pôr ${q.titulo} no sorteio`}</span>
      </label>
    </li>
  )
}
