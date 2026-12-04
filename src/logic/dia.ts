import type { Sorteio } from '../types'
import { diasEntre } from './datas'

/** Por quantos dias uma quest aceita continua aberta (hoje conta como o dia 1). */
export const DIAS_QUEST_ABERTA = 3

export type EstadoDoDia =
  | { tipo: 'nada' }
  | { tipo: 'hoje'; sorteio: Sorteio }
  | { tipo: 'em-andamento'; sorteio: Sorteio; dia: number }

/** Dia do sorteio aceito (1, 2 ou 3) ou null se a janela já passou. */
export function diaDaQuestAberta(s: Sorteio, hoje: string): number | null {
  if (s.status !== 'aceita') return null
  const d = diasEntre(s.aceitaEm ?? s.data, hoje) + 1
  return d >= 1 && d <= DIAS_QUEST_ABERTA ? d : null
}

export function estadoDoDia(hoje: string, sorteios: Sorteio[]): EstadoDoDia {
  const deHoje = sorteios.find((s) => s.data === hoje)
  if (deHoje) return { tipo: 'hoje', sorteio: deHoje }
  const aberta = sorteios
    .filter((s) => s.data < hoje)
    .sort((a, b) => b.data.localeCompare(a.data))
    .find((s) => diaDaQuestAberta(s, hoje) !== null)
  if (aberta) return { tipo: 'em-andamento', sorteio: aberta, dia: diaDaQuestAberta(aberta, hoje)! }
  return { tipo: 'nada' }
}

/** Quests aceitas cuja janela de 3 dias acabou: viram "pulada", sem punição. */
export function sorteiosVencidos(hoje: string, sorteios: Sorteio[]): Sorteio[] {
  return sorteios.filter((s) => s.status === 'aceita' && s.data < hoje && diaDaQuestAberta(s, hoje) === null)
}
