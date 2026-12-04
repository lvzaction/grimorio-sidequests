import bruto from './quests.json'
import type { Banco, CategoriaId } from '../types'

export const banco = bruto as Banco

/** Ordem fixa das categorias, que dá o numeral romano de cada tomo. */
export const ORDEM_CATEGORIAS = Object.keys(banco.categorias) as CategoriaId[]

export function nomeCategoria(id: CategoriaId): string {
  return banco.categorias[id]
}

const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']
export function numeralCategoria(id: CategoriaId): string {
  return ROMANOS[ORDEM_CATEGORIAS.indexOf(id)] ?? '?'
}
