import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { ClimaSelo, type EstadoClima } from '../components/ClimaSelo'
import { db, gravarMeta, lerMeta, pedirPersistencia } from '../db'
import { exportarBackup, importarBackup, resumirBackup, validarBackup, type Backup } from '../lib/backup'
import { CONFIG_PADRAO, obterClima, type Config as TipoConfig } from '../lib/clima'
import { hojeLocal } from '../lib/data'
import { voltar } from '../lib/rota'
import { useEscolhaTema, type EscolhaTema } from '../lib/tema'

const dataBonita = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00' : iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
const tamanho = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB`

export function Config() {
  const config = useLiveQuery(async () => ({ ...CONFIG_PADRAO, ...(await lerMeta<TipoConfig>('config')) }), [])
  const ultimoBackup = useLiveQuery(async () => (await lerMeta<string>('ultimoBackup')) ?? null, [])
  const [teste, setTeste] = useState<EstadoClima>({ tipo: 'desligado' })
  if (!config || ultimoBackup === undefined) return <p className="carregando">Abrindo…</p>

  async function mudarClima(ligado: boolean) {
    await gravarMeta('config', { ...config, climaLigado: ligado })
    if (!ligado) return setTeste({ tipo: 'desligado' })
    setTeste({ tipo: 'buscando' })
    try {
      setTeste({ tipo: 'ok', clima: await obterClima(true) })
    } catch (e) {
      const negado = e instanceof GeolocationPositionError && e.code === e.PERMISSION_DENIED
      setTeste({ tipo: 'erro', msg: negado ? 'O navegador negou a localização. Libere nas permissões do site e tente de novo.' : 'Não consegui ler o céu agora. Tento de novo quando abrir o Início.' })
    }
  }

  return (
    <>
      <button className="voltar" onClick={voltar}>
        ← Voltar
      </button>
      <header className="titulo-tela">
        <h1>Ajustes</h1>
      </header>

      <section className="ajuste">
        <div className="ajuste-linha">
          <div>
            <h2>Clima do dia</h2>
            <p>Em dia de chuva, quests que pedem sol não são sorteadas.</p>
          </div>
          <label className="chave">
            <input type="checkbox" checked={config.climaLigado} onChange={(e) => mudarClima(e.target.checked)} />
            <span className="sr-only">Usar o clima no sorteio</span>
          </label>
        </div>
        <p className="ajuste-nota">
          Usa a localização do aparelho, arredondada para cerca de 1 km, só para perguntar o tempo ao Open-Meteo (gratuito, sem
          conta). A posição não fica guardada.
        </p>
        <ClimaSelo estado={teste} />
      </section>

      <SecaoTema />
      <SecaoBackup ultimo={ultimoBackup} />
      <SecaoProtecao />
      <SecaoResetar />
    </>
  )
}

function SecaoBackup({ ultimo }: { ultimo: string | null }) {
  const [msg, setMsg] = useState<string | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [lido, setLido] = useState<Backup | null>(null)
  const arquivo = useRef<HTMLInputElement>(null)

  async function exportar() {
    setOcupado(true)
    setMsg(null)
    const hoje = hojeLocal()
    const anterior = await lerMeta<string>('ultimoBackup')
    try {
      await gravarMeta('ultimoBackup', hoje) // vai junto no arquivo
      const blob = new Blob([JSON.stringify(await exportarBackup(db))], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `grimorio-backup-${hoje}.json`
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 10_000)
      setMsg(`Backup salvo (${tamanho(blob.size)}). Guarde o arquivo fora do celular: Drive, e-mail ou computador.`)
    } catch {
      await gravarMeta('ultimoBackup', anterior)
      setMsg('Não consegui montar o backup. Tente de novo.')
    } finally {
      setOcupado(false)
    }
  }

  async function escolher(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]
    e.target.value = ''
    if (!f) return
    setMsg(null)
    try {
      setLido(validarBackup(JSON.parse(await f.text())))
    } catch (err) {
      setLido(null)
      setMsg(err instanceof SyntaxError ? 'Esse arquivo não é um backup do Grimório.' : (err as Error).message)
    }
  }

  async function restaurar() {
    if (!lido) return
    if (!window.confirm('Isso troca tudo o que está neste aparelho pelo conteúdo do backup. Continuar?')) return
    setOcupado(true)
    try {
      await importarBackup(db, lido)
      setLido(null)
      setMsg('Backup restaurado. O grimório voltou como estava.')
    } catch {
      setMsg('Não consegui restaurar. Nada foi alterado.')
    } finally {
      setOcupado(false)
    }
  }

  const resumo = lido && resumirBackup(lido)
  return (
    <section className="ajuste">
      <h2>Backup</h2>
      <p>Um arquivo só com o diário, as fotos, os selos e as suas quests. Os dados moram só neste aparelho, então guarde uma cópia de vez em quando.</p>
      <p className="ajuste-status">{ultimo ? `Último backup: ${dataBonita(ultimo)}.` : 'Nenhum backup feito ainda.'}</p>
      <div className="fila-botoes">
        <button className="botao" onClick={exportar} disabled={ocupado}>
          Exportar backup
        </button>
        <button className="botao botao-papel" onClick={() => arquivo.current?.click()} disabled={ocupado}>
          Importar
        </button>
        <input ref={arquivo} className="arquivo-oculto" type="file" accept="application/json,.json" onChange={escolher} tabIndex={-1} aria-hidden />
      </div>
      {resumo && (
        <div className="resumo-backup">
          <p className="rotulo">◆ Backup de {dataBonita(resumo.exportadoEm)}</p>
          <ul>
            <li>{resumo.registros} {resumo.registros === 1 ? 'registro' : 'registros'} no diário</li>
            <li>{resumo.fotos} {resumo.fotos === 1 ? 'foto' : 'fotos'}</li>
            <li>{resumo.quests} {resumo.quests === 1 ? 'quest sua' : 'quests suas'}</li>
          </ul>
          <div className="fila-botoes">
            <button className="botao" onClick={restaurar} disabled={ocupado}>
              Restaurar este backup
            </button>
            <button className="botao-texto" onClick={() => setLido(null)}>
              Cancelar
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p className="aviso" role="status">
          {msg}
        </p>
      )}
    </section>
  )
}

function SecaoProtecao() {
  const [protegido, setProtegido] = useState<boolean | null>(null)
  const [uso, setUso] = useState<number | null>(null)
  const suporta = typeof navigator !== 'undefined' && !!navigator.storage?.persisted

  useEffect(() => {
    if (!suporta) return
    navigator.storage.persisted().then(setProtegido)
    navigator.storage.estimate?.().then((e) => setUso(e.usage ?? null))
  }, [suporta])

  if (!suporta) return null
  return (
    <section className="ajuste">
      <h2>Proteção dos dados</h2>
      <p>Com a proteção ligada, o navegador não apaga o grimório quando o aparelho fica sem espaço.</p>
      <p className={'ajuste-status' + (protegido ? ' protegido' : '')}>
        {protegido === null ? 'Verificando…' : protegido ? '✦ Dados protegidos.' : 'Ainda sem proteção.'}
        {uso !== null && ` Ocupando ${tamanho(uso)}.`}
      </p>
      {protegido === false && (
        <>
          <div className="fila-botoes">
            <button className="botao botao-papel" onClick={async () => setProtegido(await pedirPersistencia())}>
              Pedir proteção
            </button>
          </div>
          <p className="ajuste-nota">Se o navegador recusar, instalar o app na tela inicial costuma ajudar. O backup continua sendo a garantia.</p>
        </>
      )}
    </section>
  )
}

function SecaoResetar() {
  const hoje = hojeLocal()
  const deHoje = useLiveQuery(async () => (await db.sorteios.get(hoje)) ?? null, [hoje])
  const [feito, setFeito] = useState(false)

  async function resetar() {
    if (!window.confirm('Apagar o sorteio de hoje? A carta volta a ficar virada. O diário não muda.')) return
    await db.sorteios.delete(hoje)
    setFeito(true)
  }

  return (
    <section className="ajuste">
      <h2>Resetar o dia</h2>
      <p>Desfaz o sorteio de hoje, como se a carta nunca tivesse sido virada. Registros no diário ficam.</p>
      <div className="fila-botoes">
        <button className="botao botao-papel" onClick={resetar} disabled={!deHoje}>
          Resetar o dia
        </button>
      </div>
      {feito && !deHoje && <p className="aviso">Pronto: a carta de hoje está virada de novo.</p>}
      {!feito && !deHoje && <p className="ajuste-nota">Ainda não tem sorteio hoje.</p>}
    </section>
  )
}

const TEMAS: [EscolhaTema, string][] = [
  ['auto', 'Automático'],
  ['dia', 'Pergaminho'],
  ['noite', 'Noturno'],
]

function SecaoTema() {
  const [escolha, escolher] = useEscolhaTema()
  return (
    <section className="ajuste">
      <h2>Tinta da tela</h2>
      <p>Pergaminho claro de dia, ou papel escuro com tinta dourada à noite.</p>
      <div className="segmentos ajuste-segmentos" role="radiogroup" aria-label="Tema">
        {TEMAS.map(([v, nome]) => (
          <button key={v} type="button" role="radio" aria-checked={escolha === v} className="segmento" onClick={() => escolher(v)}>
            {nome}
          </button>
        ))}
      </div>
      <p className="ajuste-nota">No automático, segue o modo escuro do aparelho.</p>
    </section>
  )
}
