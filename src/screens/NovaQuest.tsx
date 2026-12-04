import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { ORDEM_CATEGORIAS, nomeCategoria } from '../data/banco'
import { db } from '../db'
import { irPara, voltar } from '../lib/rota'
import { montarQuest, rascunhoDe, rascunhoVazio, validarRascunho, type Rascunho } from '../logic/novaQuest'
import type { Estrelas } from '../types'

const TEMPOS = [
  { min: 15, nome: '15 min' },
  { min: 30, nome: '30 min' },
  { min: 60, nome: '1 hora' },
  { min: 120, nome: '2 horas' },
  { min: 180, nome: '3 horas' },
  { min: 240, nome: '4 horas' },
  { min: 1440, nome: 'O dia todo' },
]

export function NovaQuest({ id }: { id?: string }) {
  // undefined = carregando; null = quest nova (ou não encontrada)
  const existente = useLiveQuery(async () => (id ? ((await db.quests.get(id)) ?? null) : null), [id])
  const [r, setR] = useState<Rascunho | null>(id ? null : rascunhoVazio())
  const [erros, setErros] = useState<string[]>([])
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (id && existente && !r) setR(rascunhoDe(existente))
  }, [id, existente, r])

  if (id && existente === undefined) return <p className="carregando">Abrindo…</p>
  if (id && (!existente || existente.origem !== 'minha')) return <p className="vazio">Só dá pra editar quests suas.</p>
  if (!r) return <p className="carregando">Abrindo…</p>

  const muda = <K extends keyof Rascunho>(k: K, v: Rascunho[K]) => setR({ ...r, [k]: v })
  const texto = (k: keyof Rascunho) => ({
    value: r[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => muda(k, e.target.value as never),
  })

  async function salvar() {
    const problemas = validarRascunho(r!)
    setErros(problemas)
    if (problemas.length) return window.scrollTo({ top: 0, behavior: 'smooth' })
    setSalvando(true)
    const quest = montarQuest(r!, {
      idExistente: existente?.id,
      sufixo: crypto.randomUUID().slice(0, 4),
      ativa: existente?.ativa,
    })
    await db.quests.put(quest)
    irPara('quest', quest.id, true)
  }

  return (
    <article className="nova">
      <button className="voltar" onClick={voltar}>
        ← Voltar
      </button>
      <header className="titulo-tela">
        <p className="rotulo">◆ {existente ? 'Editar quest' : 'Escrever no grimório'}</p>
        <h1 className="concluir-titulo">{existente ? existente.titulo : 'Nova quest'}</h1>
      </header>

      {erros.length > 0 && (
        <ul className="erros" role="alert">
          {erros.map((e) => (
            <li key={e}>{e}</li>
          ))}
        </ul>
      )}

      <Campo rotulo="Título" id="f-titulo">
        <input id="f-titulo" className="campo-texto campo-linha" maxLength={60} placeholder="Horta na Janela" {...texto('titulo')} />
      </Campo>

      <Campo rotulo="Tomo" id="f-cat">
        <select id="f-cat" className="campo-select" value={r.categoria} onChange={(e) => muda('categoria', e.target.value as Rascunho['categoria'])}>
          <option value="">Escolha…</option>
          {ORDEM_CATEGORIAS.map((c) => (
            <option key={c} value={c}>
              {nomeCategoria(c)}
            </option>
          ))}
        </select>
      </Campo>

      <Campo rotulo="Descrição" id="f-desc">
        <textarea id="f-desc" className="campo-texto" rows={3} placeholder="O que é pra fazer, em uma ou duas frases." {...texto('descricao')} />
      </Campo>

      <Campo rotulo="Tempo" id="f-tempo">
        <select id="f-tempo" className="campo-select" value={r.tempo_min} onChange={(e) => muda('tempo_min', Number(e.target.value))}>
          {!TEMPOS.some((t) => t.min === r.tempo_min) && <option value={r.tempo_min}>{r.tempo_min} min</option>}
          {TEMPOS.map((t) => (
            <option key={t.min} value={t.min}>
              {t.nome}
            </option>
          ))}
        </select>
      </Campo>

      <div className="estrelas-form">
        <Losangos rotulo="Custo" valor={r.custo} onChange={(v) => muda('custo', v)} />
        <Losangos rotulo="Social" valor={r.social} onChange={(v) => muda('social', v)} />
        <Losangos rotulo="Dificuldade" valor={r.dificuldade} onChange={(v) => muda('dificuldade', v)} />
      </div>

      <Segmentos rotulo="Energia" valor={r.energia} onChange={(v) => muda('energia', v)} opcoes={[['baixa', 'Baixa'], ['media', 'Média'], ['alta', 'Alta']]} />
      <Segmentos rotulo="Lugar" valor={r.lugar} onChange={(v) => muda('lugar', v)} opcoes={[['casa', 'Casa'], ['rua', 'Rua'], ['tanto-faz', 'Tanto faz']]} />
      <Segmentos rotulo="Companhia" valor={r.companhia} onChange={(v) => muda('companhia', v)} opcoes={[['sozinha', 'Sozinha'], ['acompanhada', 'Junto'], ['tanto-faz', 'Tanto faz']]} />
      <Segmentos rotulo="Clima" valor={r.clima} onChange={(v) => muda('clima', v)} opcoes={[['sol', 'Sol'], ['chuva', 'Chuva'], ['qualquer', 'Qualquer']]} />

      <details className="mais-campos">
        <summary className="rotulo">◆ Mais detalhes (opcional)</summary>
        <Campo rotulo="Objetivo" id="f-obj">
          <input id="f-obj" className="campo-texto campo-linha" {...texto('objetivo')} />
        </Campo>
        <Campo rotulo="Passo a passo · um por linha" id="f-passos">
          <textarea id="f-passos" className="campo-texto" rows={4} {...texto('passos')} />
        </Campo>
        <Campo rotulo="Materiais · um por linha" id="f-mat">
          <textarea id="f-mat" className="campo-texto" rows={3} {...texto('materiais')} />
        </Campo>
        <Campo rotulo="Modo fácil" id="f-facil">
          <input id="f-facil" className="campo-texto campo-linha" {...texto('modo_facil')} />
        </Campo>
        <Campo rotulo="Modo hard" id="f-hard">
          <input id="f-hard" className="campo-texto campo-linha" {...texto('modo_hard')} />
        </Campo>
        <Campo rotulo="Pergunta pra responder ao concluir" id="f-reg">
          <input id="f-reg" className="campo-texto campo-linha" placeholder="O que você descobriu?" {...texto('registro')} />
        </Campo>
        <Campo rotulo="Tags · separadas por vírgula" id="f-tags">
          <input id="f-tags" className="campo-texto campo-linha" {...texto('tags')} />
        </Campo>
      </details>

      <div className="fila-botoes">
        <button className="botao" onClick={salvar} disabled={salvando}>
          {existente ? 'Salvar mudanças' : 'Escrever no grimório'}
        </button>
      </div>
    </article>
  )
}

function Campo({ rotulo, id, children }: { rotulo: string; id: string; children: React.ReactNode }) {
  return (
    <div className="campo">
      <label htmlFor={id} className="rotulo campo-rotulo">
        ◆ {rotulo}
      </label>
      {children}
    </div>
  )
}

function Losangos({ rotulo, valor, onChange }: { rotulo: string; valor: Estrelas; onChange: (v: Estrelas) => void }) {
  return (
    <div className="losangos-form">
      <span className="rotulo campo-rotulo">{rotulo}</span>
      <div className="nota" role="radiogroup" aria-label={rotulo}>
        {([1, 2, 3, 4, 5] as Estrelas[]).map((n) => (
          <button key={n} type="button" role="radio" aria-checked={valor === n} aria-label={`${rotulo} ${n} de 5`} className={n <= valor ? 'cheia' : ''} onClick={() => onChange(n)}>
            ◆
          </button>
        ))}
      </div>
    </div>
  )
}

function Segmentos<T extends string>({ rotulo, valor, onChange, opcoes }: { rotulo: string; valor: T; onChange: (v: T) => void; opcoes: [T, string][] }) {
  return (
    <div className="campo">
      <span className="rotulo campo-rotulo">◆ {rotulo}</span>
      <div className="segmentos" role="radiogroup" aria-label={rotulo}>
        {opcoes.map(([v, nome]) => (
          <button key={v} type="button" role="radio" aria-checked={valor === v} className="segmento" onClick={() => onChange(v)}>
            {nome}
          </button>
        ))}
      </div>
    </div>
  )
}
