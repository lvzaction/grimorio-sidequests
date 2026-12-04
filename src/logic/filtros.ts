import type { Filtros } from './sorteio'

export const OPCOES_TEMPO = [
  { valor: 30, nome: '≤ 30 min' },
  { valor: 120, nome: '≤ 2 h' },
  { valor: undefined, nome: 'o dia todo' },
] as const

export const OPCOES_CUSTO = [
  { valor: 1, nome: 'grátis' },
  { valor: 2, nome: 'baratinho' },
  { valor: undefined, nome: 'tanto faz' },
] as const

const NOMES: Record<keyof Filtros, string> = {
  tempoMax: 'o tempo',
  custoMax: 'o custo',
  energia: 'a energia',
  lugar: 'o lugar',
  companhia: 'a companhia',
}

/** Quantos filtros estão ligados (para o resumo fechado). */
export function contarFiltros(f: Filtros): number {
  return Object.values(f).filter((v) => v !== undefined).length
}

/** Frase gentil quando o sorteio precisou soltar filtros. */
export function mensagemAfrouxados(chaves: (keyof Filtros)[]): string | null {
  if (chaves.length === 0) return null
  const nomes = chaves.map((c) => NOMES[c])
  const lista = nomes.length === 1 ? nomes[0] : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`
  return `Nenhum feitiço cabia em todos os filtros, então soltei ${lista}.`
}

/** Liga um valor, ou desliga se ele já estava escolhido. */
export function alternar<K extends keyof Filtros>(f: Filtros, chave: K, valor: Filtros[K]): Filtros {
  const novo = { ...f }
  if (novo[chave] === valor || valor === undefined) delete novo[chave]
  else novo[chave] = valor
  return novo
}
