import type { Quest } from '../types'

export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

/** Busca sem acento no título, descrição e tags. Todas as palavras precisam aparecer. */
export function buscarQuests(quests: Quest[], termo: string): Quest[] {
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean)
  if (palavras.length === 0) return quests
  return quests.filter((q) => {
    const alvo = normalizar([q.titulo, q.descricao, ...q.tags].join(' '))
    return palavras.every((p) => alvo.includes(p))
  })
}

export function formatarTempo(min: number): string {
  if (min >= 1440) return 'o dia todo'
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  const m = min % 60
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`
}
