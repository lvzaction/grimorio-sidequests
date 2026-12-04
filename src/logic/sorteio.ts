import type { Quest, Registro, Sorteio } from '../types'
import { diasEntre } from './datas'

export type Energia = Quest['energia']

export type Filtros = {
  /** minutos disponíveis; undefined = sem limite */
  tempoMax?: number
  /** energia disponível: a quest precisa pedir no máximo isso */
  energia?: Energia
  custoMax?: number
  lugar?: 'casa' | 'rua'
  companhia?: 'sozinha' | 'acompanhada'
}

export type ContextoSorteio = {
  hoje: string
  quests: Quest[]
  sorteios: Sorteio[]
  registros: Registro[]
  filtros?: Filtros
  chuva?: boolean
  /** quests que não podem sair agora (ex.: a carta que está sendo trocada) */
  excluir?: string[]
  rng?: () => number
}

export type ResultadoSorteio = {
  quest: Quest
  subIndex?: number
  /** filtros que precisaram ser soltos para sobrar alguma quest */
  afrouxados: (keyof Filtros)[]
}

export const DIAS_SEM_REPETIR_CONCLUIDA = 14
export const DIAS_SEM_REPETIR_PULADA = 3
const NIVEL_ENERGIA: Record<Energia, number> = { baixa: 0, media: 1, alta: 2 }
/** Ordem em que os filtros são soltos quando nada sobra. */
const ORDEM_AFROUXAR: (keyof Filtros)[] = ['tempoMax', 'custoMax', 'energia', 'lugar', 'companhia']

function passaFiltros(q: Quest, f: Filtros, chuva: boolean): boolean {
  if (f.tempoMax !== undefined && q.tempo_min > f.tempoMax) return false
  if (f.energia && NIVEL_ENERGIA[q.energia] > NIVEL_ENERGIA[f.energia]) return false
  if (f.custoMax !== undefined && q.custo > f.custoMax) return false
  if (f.lugar && q.lugar !== f.lugar && q.lugar !== 'tanto-faz' && q.lugar !== 'qualquer') return false
  if (f.companhia && q.companhia !== f.companhia && q.companhia !== 'tanto-faz') return false
  if (chuva && q.clima === 'sol') return false
  return true
}

/** Sub-quests de uma campanha que ainda não foram concluídas. */
export function subQuestsPendentes(q: Quest, registros: Registro[]): number[] {
  const feitas = new Set(registros.filter((r) => r.questId === q.id && r.subIndex !== undefined).map((r) => r.subIndex))
  return q.sub_quests.map((_, i) => i).filter((i) => !feitas.has(i))
}

function recente(registros: Registro[], hoje: string, dias: number, pred: (r: Registro) => boolean): boolean {
  return registros.some((r) => pred(r) && diasEntre(r.data, hoje) < dias)
}

/** Quests que podem sair hoje sem olhar os filtros (ativas, fora das janelas de descanso). */
function elegiveis(ctx: ContextoSorteio): Quest[] {
  const { hoje, registros, sorteios } = ctx
  const excluir = new Set(ctx.excluir ?? [])
  const puladas = new Set(
    sorteios
      .filter((s) => s.status === 'pulada' && diasEntre(s.data, hoje) < DIAS_SEM_REPETIR_PULADA)
      .map((s) => s.questId),
  )
  return ctx.quests.filter((q) => {
    if (q.ativa === false || excluir.has(q.id) || puladas.has(q.id)) return false
    if (q.sub_quests.length > 0) {
      // Campanha: a regra dos 14 dias vale por sub-quest. Enquanto houver sub pendente, a campanha segue no sorteio.
      if (subQuestsPendentes(q, registros).length > 0) return true
    }
    return !recente(registros, hoje, DIAS_SEM_REPETIR_CONCLUIDA, (r) => r.questId === q.id)
  })
}

export function pesoDaQuest(q: Quest, ctx: ContextoSorteio, categoriasRecentes: Set<string>): number {
  let peso = 1
  if (!categoriasRecentes.has(q.categoria)) peso *= 1.5
  if (!ctx.registros.some((r) => r.questId === q.id)) peso *= 1.3
  if (q.dificuldade >= 4 && ctx.filtros?.energia === 'baixa') peso *= 0.6
  return peso
}

function escolherPonderado<T>(itens: T[], pesos: number[], rng: () => number): T {
  const total = pesos.reduce((a, b) => a + b, 0)
  let alvo = rng() * total
  for (let i = 0; i < itens.length; i++) {
    alvo -= pesos[i]
    if (alvo < 0) return itens[i]
  }
  return itens[itens.length - 1]
}

export function sortear(ctx: ContextoSorteio): ResultadoSorteio | null {
  const rng = ctx.rng ?? Math.random
  const base = elegiveis(ctx)
  const filtros: Filtros = { ...ctx.filtros }
  const afrouxados: (keyof Filtros)[] = []

  let candidatas = base.filter((q) => passaFiltros(q, filtros, !!ctx.chuva))
  for (const chave of ORDEM_AFROUXAR) {
    if (candidatas.length > 0) break
    if (filtros[chave] === undefined) continue
    delete filtros[chave]
    afrouxados.push(chave)
    candidatas = base.filter((q) => passaFiltros(q, filtros, !!ctx.chuva))
  }
  if (candidatas.length === 0) return null

  const porId = new Map(ctx.quests.map((q) => [q.id, q]))
  const ultimos = [...ctx.sorteios].sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5)
  const categoriasRecentes = new Set(ultimos.map((s) => porId.get(s.questId)?.categoria).filter(Boolean) as string[])

  const quest = escolherPonderado(
    candidatas,
    candidatas.map((q) => pesoDaQuest(q, ctx, categoriasRecentes)),
    rng,
  )

  let subIndex: number | undefined
  if (quest.sub_quests.length > 0) {
    const pendentes = subQuestsPendentes(quest, ctx.registros)
    const opcoes = pendentes.length ? pendentes : quest.sub_quests.map((_, i) => i)
    subIndex = opcoes[Math.floor(rng() * opcoes.length)]
  }
  return { quest, subIndex, afrouxados }
}

/** Gerador determinístico para testes. */
export function rngComSemente(semente: number): () => number {
  let a = semente >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
