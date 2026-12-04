import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { Foto } from '../components/Foto'
import { Estrela8 } from '../components/Icones'
import { db } from '../db'
import { hojeLocal } from '../lib/data'
import { comprimirFoto } from '../lib/foto'
import { irPara, voltar } from '../lib/rota'
import { sorteioDaQuest } from '../logic/conclusao'
import { subQuestsPendentes } from '../logic/sorteio'
import type { Estrelas, Registro, Sorteio } from '../types'

const MAX_FOTOS = 3
const MODOS: { id: Registro['modo']; nome: string }[] = [
  { id: 'facil', nome: 'Fácil' },
  { id: 'normal', nome: 'Normal' },
  { id: 'hard', nome: 'Hard' },
]

export function Concluir({ id }: { id?: string }) {
  const hoje = hojeLocal()
  const quest = useLiveQuery(() => (id ? db.quests.get(id) : undefined), [id])
  const sorteios = useLiveQuery(() => db.sorteios.toArray(), [])
  const registros = useLiveQuery(() => (id ? db.registros.where('questId').equals(id).toArray() : []), [id])

  const [modo, setModo] = useState<Registro['modo']>('normal')
  const [nota, setNota] = useState<Estrelas>(4)
  const [texto, setTexto] = useState('')
  const [fotos, setFotos] = useState<Blob[]>([])
  const [sub, setSub] = useState<number | undefined>()
  const [processando, setProcessando] = useState(false)
  const [carimbo, setCarimbo] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  // Fixa o sorteio na primeira leitura, para a tela não mudar depois de selar.
  const doDiaFixo = useRef<Sorteio | undefined | null>(null)
  if (doDiaFixo.current === null && quest && sorteios) doDiaFixo.current = sorteioDaQuest(hoje, sorteios, quest.id)
  const doDia = doDiaFixo.current ?? undefined
  const pendentes = quest && registros ? subQuestsPendentes(quest, registros) : []

  // Campanha: usa a sub-quest sorteada; se for avulsa, sugere a primeira pendente.
  useEffect(() => {
    if (!quest || quest.sub_quests.length === 0 || sub !== undefined) return
    setSub(doDia?.subIndex ?? pendentes[0] ?? 0)
  }, [quest, doDia, pendentes, sub])

  if (quest === undefined || !sorteios || !registros) return <p className="carregando">Abrindo…</p>
  if (!quest) return <p className="vazio">Essa quest não existe mais.</p>

  async function adicionarFotos(lista: FileList | null) {
    if (!lista) return
    setErro(null)
    setProcessando(true)
    try {
      const novas = await Promise.all([...lista].slice(0, MAX_FOTOS - fotos.length).map(comprimirFoto))
      setFotos((f) => [...f, ...novas].slice(0, MAX_FOTOS))
    } catch {
      setErro('Não deu pra ler uma das fotos. Tenta outra?')
    } finally {
      setProcessando(false)
    }
  }

  async function salvar() {
    setProcessando(true)
    const registro: Registro = {
      id: crypto.randomUUID(),
      questId: quest!.id,
      subIndex: quest!.sub_quests.length ? sub : undefined,
      data: hoje,
      modo,
      nota,
      texto: texto.trim(),
      fotos,
    }
    await db.transaction('rw', db.registros, db.sorteios, async () => {
      await db.registros.add(registro)
      if (doDia) await db.sorteios.put({ ...doDia, status: 'concluida' })
    })
    setCarimbo(true)
    const espera = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 900 : 1600
    setTimeout(() => irPara('diario', undefined, true), espera)
  }

  return (
    <article className="concluir">
      <button className="voltar" onClick={voltar}>
        ← Voltar
      </button>
      <header className="titulo-tela concluir-topo">
        <p className="rotulo">◆ Concluir {doDia ? 'a quest do dia' : 'quest avulsa'}</p>
        <h1 className="concluir-titulo">{quest.titulo}</h1>
      </header>

      {quest.sub_quests.length > 0 && (
        <Campo rotulo="Qual desafio">
          {doDia?.subIndex !== undefined ? (
            <p className="concluir-sub">{quest.sub_quests[doDia.subIndex]}</p>
          ) : (
            <select className="campo-select" value={sub ?? 0} onChange={(e) => setSub(Number(e.target.value))}>
              {quest.sub_quests.map((s, i) => (
                <option key={s} value={i}>
                  {pendentes.includes(i) ? '' : '✦ '}
                  {s}
                </option>
              ))}
            </select>
          )}
        </Campo>
      )}

      <Campo rotulo="Modo usado">
        <div className="segmentos" role="radiogroup" aria-label="Modo usado">
          {MODOS.map((m) => (
            <button key={m.id} role="radio" aria-checked={modo === m.id} className="segmento" onClick={() => setModo(m.id)}>
              {m.nome}
            </button>
          ))}
        </div>
        {modo === 'facil' && quest.modo_facil && <p className="dica">{quest.modo_facil}</p>}
        {modo === 'hard' && quest.modo_hard && <p className="dica">{quest.modo_hard}</p>}
      </Campo>

      <Campo rotulo="Como foi">
        <div className="nota" role="radiogroup" aria-label="Nota de 1 a 5">
          {([1, 2, 3, 4, 5] as Estrelas[]).map((n) => (
            <button key={n} role="radio" aria-checked={nota === n} aria-label={`${n} de 5`} className={n <= nota ? 'cheia' : ''} onClick={() => setNota(n)}>
              ◆
            </button>
          ))}
        </div>
      </Campo>

      <Campo rotulo="Registro">
        <label className="sr-only" htmlFor="registro-texto">
          {quest.registro || 'Como foi?'}
        </label>
        <p className="pergunta">{quest.registro || 'Como foi?'}</p>
        <textarea id="registro-texto" className="campo-texto" rows={5} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva com a tinta que tiver…" />
      </Campo>

      <Campo rotulo={`Fotos · até ${MAX_FOTOS}`}>
        <div className="fotos-grade">
          {fotos.map((f, i) => (
            <div key={i} className="foto-mini">
              <Foto blob={f} alt={`Foto ${i + 1}`} />
              <button aria-label={`Tirar foto ${i + 1}`} onClick={() => setFotos((l) => l.filter((_, j) => j !== i))}>
                ×
              </button>
            </div>
          ))}
          {fotos.length < MAX_FOTOS && (
            <label className="foto-add">
              <input type="file" accept="image/*" multiple onChange={(e) => (adicionarFotos(e.target.files), (e.target.value = ''))} />
              <span>{processando ? '…' : '+ foto'}</span>
            </label>
          )}
        </div>
        {erro && <p className="aviso">{erro}</p>}
      </Campo>

      <div className="fila-botoes">
        <button className="botao" onClick={salvar} disabled={processando || carimbo}>
          Selar no diário
        </button>
      </div>

      {carimbo && (
        <div className="carimbo-fundo" role="status" aria-label="Quest concluída">
          <div className="carimbo">
            <svg viewBox="-60 -60 120 120" aria-hidden>
              <defs>
                <path id="arco-carimbo" d="M-42 0a42 42 0 1 1 84 0a42 42 0 1 1 -84 0" />
              </defs>
              <circle r="56" fill="none" stroke="currentColor" strokeWidth="3" />
              <circle r="50" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle r="30" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <text fontSize="11" letterSpacing="4" fill="currentColor" fontWeight="700">
                <textPath href="#arco-carimbo">CONCLUÍDA ✦ SELADA ✦ {hoje.split('-').reverse().slice(0, 2).join('·')} ✦</textPath>
              </text>
            </svg>
            <Estrela8 className="carimbo-estrela" />
          </div>
        </div>
      )}
    </article>
  )
}

function Campo({ rotulo, children }: { rotulo: string; children: React.ReactNode }) {
  return (
    <section className="campo">
      <h2 className="rotulo">◆ {rotulo}</h2>
      {children}
    </section>
  )
}
