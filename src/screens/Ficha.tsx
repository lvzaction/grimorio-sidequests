import { useLiveQuery } from 'dexie-react-hooks'
import { IconeCategoria } from '../components/Icones'
import { Estrelinhas } from '../components/Moldura'
import { nomeCategoria, numeralCategoria } from '../data/banco'
import { db } from '../db'
import { hojeLocal } from '../lib/data'
import { href, irPara, voltar } from '../lib/rota'
import { formatarTempo } from '../lib/texto'
import { sorteioDaQuest } from '../logic/conclusao'
import { subQuestsPendentes } from '../logic/sorteio'
import type { Quest } from '../types'

const ENERGIA = { baixa: 'Energia baixa', media: 'Energia média', alta: 'Energia alta' }
const LUGAR = { casa: 'Em casa', rua: 'Na rua', 'tanto-faz': 'Casa ou rua', qualquer: 'Casa ou rua' }
const COMPANHIA = { sozinha: 'Sozinha', acompanhada: 'Acompanhada', 'tanto-faz': 'Sozinha ou acompanhada' }
const CLIMA = { sol: 'Dia de sol', chuva: 'Bom pra chuva', qualquer: null }

export function Ficha({ id }: { id?: string }) {
  const hoje = hojeLocal()
  const quest = useLiveQuery(() => (id ? db.quests.get(id) : undefined), [id])
  const registros = useLiveQuery(() => (id ? db.registros.where('questId').equals(id).toArray() : []), [id])
  const sorteios = useLiveQuery(() => db.sorteios.toArray(), [])

  if (quest === undefined || !registros || !sorteios) return <p className="carregando">Abrindo a ficha…</p>
  if (!quest) return <p className="vazio">Essa quest não existe mais.</p>

  const doDia = sorteioDaQuest(hoje, sorteios, quest.id)
  const pendentes = subQuestsPendentes(quest, registros)

  return (
    <article className="ficha">
      <button className="voltar" onClick={voltar}>
        ← Voltar
      </button>

      <header className="ficha-topo">
        <span className="ficha-medalhao">
          <IconeCategoria id={quest.categoria} className="ficha-icone" />
        </span>
        <div>
          <p className="rotulo">
            Tomo {numeralCategoria(quest.categoria)} · {nomeCategoria(quest.categoria)}
          </p>
          <h1>{quest.titulo}</h1>
          {registros.length > 0 && (
            <p className="ficha-feita">✦ Feita {registros.length === 1 ? '1 vez' : `${registros.length} vezes`}</p>
          )}
        </div>
      </header>

      <div className="ficha-estrelas">
        <Estrelinhas rotulo="Custo" valor={quest.custo} />
        <Estrelinhas rotulo="Social" valor={quest.social} />
        <Estrelinhas rotulo="Dificuldade" valor={quest.dificuldade} />
      </div>

      <ul className="ficha-chips">
        <li>⧗ {formatarTempo(quest.tempo_min)}</li>
        <li>{ENERGIA[quest.energia]}</li>
        <li>{LUGAR[quest.lugar]}</li>
        <li>{COMPANHIA[quest.companhia]}</li>
        {CLIMA[quest.clima] && <li>{CLIMA[quest.clima]}</li>}
      </ul>

      <p className="ficha-desc">{quest.descricao}</p>

      {quest.objetivo && <Secao titulo="Objetivo">{quest.objetivo}</Secao>}

      {quest.materiais.length > 0 && (
        <Secao titulo="Materiais">
          <ul className="ficha-materiais">
            {quest.materiais.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </Secao>
      )}

      {quest.passos.length > 0 && (
        <Secao titulo="Passo a passo">
          <ol className="ficha-passos">
            {quest.passos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </Secao>
      )}

      {quest.sub_quests.length > 0 && (
        <Secao titulo={`Campanha · ${quest.sub_quests.length - pendentes.length}/${quest.sub_quests.length}`}>
          <ol className="ficha-subs">
            {quest.sub_quests.map((s, i) => (
              <li key={s} className={pendentes.includes(i) ? '' : 'feita'}>
                {s}
              </li>
            ))}
          </ol>
        </Secao>
      )}

      {quest.skills.length > 0 && (
        <Secao titulo="O que se aprende">
          <ul className="ficha-chips">
            {quest.skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </Secao>
      )}

      <Modos quest={quest} />

      {quest.registro && (
        <p className="ficha-registro">
          <span className="rotulo">Ao concluir</span>
          <br />“{quest.registro}”
        </p>
      )}

      <div className="fila-botoes ficha-acoes">
        {doDia?.status === 'sorteada' && (
          <button className="botao botao-papel" onClick={() => db.sorteios.put({ ...doDia, status: 'aceita', aceitaEm: hoje })}>
            Aceitar
          </button>
        )}
        <a className="botao" href={href('concluir', quest.id)}>
          Concluir
        </a>
      </div>
      {!doDia && <p className="ficha-nota">Concluir por aqui registra como quest avulsa e também conta para a sequência.</p>}

      {quest.origem === 'minha' && (
        <div className="ficha-minha">
          <a href={href('nova', quest.id)}>Editar quest</a>
          {registros.length === 0 ? (
            <button className="botao-texto" onClick={() => apagarQuest(quest)}>
              Apagar quest
            </button>
          ) : (
            <span>Tem registro no diário: pra tirar do sorteio, desligue nos Tomos.</span>
          )}
        </div>
      )}
    </article>
  )
}

async function apagarQuest(q: Quest) {
  if (!window.confirm(`Apagar “${q.titulo}” do grimório? Isso não dá pra desfazer.`)) return
  await db.transaction('rw', db.quests, db.sorteios, async () => {
    await db.sorteios.where('questId').equals(q.id).delete()
    await db.quests.delete(q.id)
  })
  irPara('tomos', q.categoria, true)
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="ficha-secao">
      <h2 className="rotulo">◆ {titulo}</h2>
      <div>{children}</div>
    </section>
  )
}

function Modos({ quest }: { quest: Quest }) {
  if (!quest.modo_facil && !quest.modo_hard) return null
  return (
    <div className="ficha-modos">
      <div className="modo modo-facil">
        <h2 className="rotulo">Modo fácil</h2>
        <p>{quest.modo_facil || '—'}</p>
      </div>
      <div className="modo modo-hard">
        <h2 className="rotulo">Modo hard</h2>
        <p>{quest.modo_hard || '—'}</p>
      </div>
    </div>
  )
}
