import type { Sorteio } from '../types'
import { estadoDoDia } from './dia'

/**
 * O sorteio que deve virar "concluída" quando a quest é concluída hoje:
 * a carta de hoje ou a quest aceita que ainda está aberta, se for a mesma quest.
 * Concluir uma quest avulsa (pelos Tomos) não mexe no sorteio.
 */
export function sorteioDaQuest(hoje: string, sorteios: Sorteio[], questId: string): Sorteio | undefined {
  const e = estadoDoDia(hoje, sorteios)
  if (e.tipo === 'nada') return undefined
  const s = e.sorteio
  if (s.questId !== questId) return undefined
  return s.status === 'sorteada' || s.status === 'aceita' ? s : undefined
}

/** Novo tamanho para caber em `max` px no lado maior, sem aumentar fotos pequenas. */
export function reduzirDimensoes(largura: number, altura: number, max = 1600): { largura: number; altura: number } {
  const escala = Math.min(1, max / Math.max(largura, altura))
  return { largura: Math.round(largura * escala), altura: Math.round(altura * escala) }
}
