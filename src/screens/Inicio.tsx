import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Carta } from '../components/Carta'
import { ClimaSelo, type EstadoClima } from '../components/ClimaSelo'
import { FiltrosDia } from '../components/FiltrosDia'
import { Estrela8 } from '../components/Icones'
import { Sequencia } from '../components/Sequencia'
import { db, gravarMeta, lerMeta } from '../db'
import { CONFIG_PADRAO, obterClima, type Config } from '../lib/clima'
import { hojeLocal, saudacao } from '../lib/data'
import { DIAS_QUEST_ABERTA, estadoDoDia, sorteiosVencidos } from '../logic/dia'
import { mensagemAfrouxados } from '../logic/filtros'
import { lembreteDoDia, precisaBackup } from '../logic/lembretes'
import { sortear, type Filtros } from '../logic/sorteio'
import { href } from '../lib/rota'
import type { Sorteio } from '../types'

const GIRO_MS = 900
const semMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const esperar = (ms: number) => new Promise((r) => setTimeout(r, semMovimento() ? 0 : ms))

export function Inicio() {
  const hoje = hojeLocal()
  const quests = useLiveQuery(() => db.quests.toArray(), [])
  const sorteios = useLiveQuery(() => db.sorteios.toArray(), [])
  const registros = useLiveQuery(() => db.registros.toArray(), [])
  const [virando, setVirando] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const filtrosSalvos = useLiveQuery(async () => (await lerMeta<Filtros>('filtros')) ?? {}, [])
  const config = useLiveQuery(async () => ({ ...CONFIG_PADRAO, ...(await lerMeta<Config>('config')) }), [])
  const [clima, setClima] = useState<EstadoClima>({ tipo: 'desligado' })
  const backup = useLiveQuery(async () => ({ ultimo: await lerMeta<string>('ultimoBackup'), adiado: await lerMeta<string>('backupAdiado') }), [])

  // Quest aceita há mais de 3 dias vira "pulada", sem punição.
  useEffect(() => {
    if (!sorteios) return
    const vencidos = sorteiosVencidos(hoje, sorteios)
    if (vencidos.length) db.sorteios.bulkPut(vencidos.map((s) => ({ ...s, status: 'pulada' as const })))
  }, [sorteios, hoje])

  const climaLigado = config?.climaLigado
  useEffect(() => {
    if (!climaLigado) return setClima({ tipo: 'desligado' })
    let vivo = true
    setClima({ tipo: 'buscando' })
    obterClima()
      .then((c) => vivo && setClima({ tipo: 'ok', clima: c }))
      .catch((e: unknown) => {
        const negado = e instanceof GeolocationPositionError && e.code === e.PERMISSION_DENIED
        if (vivo) setClima({ tipo: 'erro', msg: negado ? 'Sem permissão de localização: o clima fica de fora.' : 'Não consegui ler o céu agora.' })
      })
    return () => {
      vivo = false
    }
  }, [climaLigado])

  if (!quests || !sorteios || !registros || !filtrosSalvos || !config || !backup) return <p className="carregando">Abrindo o grimório…</p>

  const filtros = filtrosSalvos
  const chuva = clima.tipo === 'ok' && clima.clima.chuva

  const estado = estadoDoDia(hoje, sorteios)
  const sorteio = estado.tipo === 'nada' ? undefined : estado.sorteio
  const quest = sorteio && quests.find((q) => q.id === sorteio.questId)
  const status = sorteio?.status
  const revelada = !!quest && !virando && status !== 'pulada'
  const lembrete = lembreteDoDia(estado, new Date().getHours(), quest?.titulo)
  const pedirBackup = precisaBackup({ ...backup, hoje, temRegistros: registros.length > 0 })

  async function acao(fn: () => Promise<void>) {
    if (ocupado) return
    setOcupado(true)
    setAviso(null)
    try {
      await fn()
    } finally {
      setOcupado(false)
    }
  }

  const sortearAgora = () =>
    acao(async () => {
      const r = sortear({ hoje, quests, sorteios, registros, filtros, chuva })
      if (!r) return setAviso('Nenhum feitiço pode sair hoje. Ligue mais quests nos Tomos.')
      await db.sorteios.put({ data: hoje, questId: r.quest.id, subIndex: r.subIndex, trocou: false, status: 'sorteada' })
      setAviso(mensagemAfrouxados(r.afrouxados))
    })

  const trocar = () =>
    acao(async () => {
      if (!sorteio || sorteio.trocou) return
      setVirando(true)
      await esperar(GIRO_MS)
      const r = sortear({ hoje, quests, sorteios, registros, filtros, chuva, excluir: [sorteio.questId] })
      if (r) {
        setAviso(mensagemAfrouxados(r.afrouxados))
        await db.sorteios.put({
          ...sorteio,
          questId: r.quest.id,
          subIndex: r.subIndex,
          trocou: true,
          anterior: { questId: sorteio.questId, subIndex: sorteio.subIndex },
        })
      } else {
        setAviso('Não sobrou outro feitiço para trocar.')
      }
      setVirando(false)
    })

  const mudar = (mudanca: Partial<Sorteio>) => acao(async () => void (await db.sorteios.put({ ...sorteio!, ...mudanca })))

  return (
    <>
      <header className="cabecalho">
        <span className="losango" aria-hidden>
          <Estrela8 className="losango-estrela" />
        </span>
        <div>
          <h1>Grimório</h1>
          <p className="sub">
            <span lang="ja">魔法の手帖</span> · Diário de tinta
          </p>
        </div>
        <a className="botao-config" href={href('config')} aria-label="Configurações">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <circle cx="12" cy="12" r="8.5" />
            <circle cx="12" cy="12" r="2.2" fill="currentColor" />
            {[0, 45, 90, 135].map((a) => (
              <line key={a} x1="12" y1="3.5" x2="12" y2="20.5" transform={`rotate(${a} 12 12)`} />
            ))}
          </svg>
        </a>
      </header>
      <p className="saudacao">{saudacao()}, aprendiz</p>
      <p className="frase">{frase(estado.tipo, status)}</p>
      {lembrete && (
        <p className="faixa" role="status">
          <span aria-hidden>◆</span> {lembrete}
        </p>
      )}
      {pedirBackup && (
        <div className="faixa faixa-backup" role="status">
          <p>
            <span aria-hidden>◆</span> Seu diário só mora neste aparelho. Que tal guardar uma cópia?
          </p>
          <div className="faixa-acoes">
            <a href={href('config')}>Fazer backup</a>
            <button className="botao-texto" onClick={() => gravarMeta('backupAdiado', hoje)}>
              Agora não
            </button>
          </div>
        </div>
      )}
      <ClimaSelo estado={clima} />
      {(estado.tipo === 'nada' || (status === 'sorteada' && !sorteio?.trocou)) && (
        <FiltrosDia filtros={filtros} onChange={(f) => gravarMeta('filtros', f)} />
      )}

      <Carta quest={quest} subIndex={sorteio?.subIndex} revelada={revelada} />
      {revelada && quest && (
        <p className="ver-ficha">
          <a href={href('quest', quest.id)}>Ler a ficha completa →</a>
        </p>
      )}

      <div className="acoes-dia" aria-live="polite">
        {estado.tipo === 'nada' && (
          <button className="botao" onClick={sortearAgora} disabled={ocupado}>
            Sortear o feitiço do dia
          </button>
        )}

        {status === 'sorteada' && quest && (
          <>
            <p className="carta-desc">{quest.descricao}</p>
            <div className="fila-botoes">
              <button className="botao" onClick={() => mudar({ status: 'aceita', aceitaEm: hoje })} disabled={ocupado}>
                Aceitar
              </button>
              <button
                className="botao botao-papel"
                onClick={trocar}
                disabled={ocupado || sorteio!.trocou}
                title={sorteio!.trocou ? 'O pergaminho de troca de hoje já foi usado' : undefined}
              >
                {sorteio!.trocou ? 'Troca usada' : 'Trocar · 1'}
              </button>
            </div>
          </>
        )}

        {status === 'aceita' && quest && (
          <>
            <p className="rotulo">
              ◆ Em andamento · dia {estado.tipo === 'em-andamento' ? estado.dia : 1} de {DIAS_QUEST_ABERTA}
            </p>
            <p className="carta-desc">{quest.descricao}</p>
            <div className="fila-botoes">
              <a className="botao" href={href('concluir', quest.id)}>
                Concluir
              </a>
              <button className="botao-texto" onClick={() => mudar({ status: 'pulada' })} disabled={ocupado}>
                Deixar pra outro dia
              </button>
            </div>
          </>
        )}

        {status === 'concluida' && quest && (
          <>
            <p className="rotulo">✦ Selada no diário</p>
            <p className="carta-desc">Amanhã o grimório vira outra página.</p>
            <a className="botao botao-papel" href={href('diario')}>
              Ver no diário
            </a>
          </>
        )}

        {status === 'pulada' && estado.tipo === 'hoje' && (
          <p className="carta-desc">Hoje o grimório descansa. Amanhã tem carta nova.</p>
        )}

        {aviso && <p className="aviso">{aviso}</p>}
      </div>
      <Sequencia hoje={hoje} registros={registros} />
    </>
  )
}

function frase(tipo: string, status?: Sorteio['status']): string {
  if (tipo === 'nada') return 'Uma carta espera virada.'
  if (status === 'sorteada') return 'A carta do dia se revelou.'
  if (status === 'aceita') return 'A tinta ainda está fresca.'
  if (status === 'concluida') return 'O selo de hoje secou.'
  return 'Descanso também é feitiço.'
}
