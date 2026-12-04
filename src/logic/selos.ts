import type { Quest, Registro } from '../types'
import { melhorSequencia } from './sequencia'

export type ContextoSelos = { registros: Registro[]; quests: Quest[] }
export type ProgressoSelo = { atual: number; meta: number }

const daCategoria = (ctx: ContextoSelos, filtro: (q: Quest) => boolean) => {
  const porId = new Map(ctx.quests.map((q) => [q.id, q]))
  return ctx.registros.filter((r) => {
    const q = porId.get(r.questId)
    return q ? filtro(q) : false
  })
}

/** Uma função pura por selo do quests.json. O selo é ganho quando atual >= meta. */
export const REGRAS_SELOS: Record<string, (ctx: ContextoSelos) => ProgressoSelo> = {
  'primeira-quest': (ctx) => ({ atual: ctx.registros.length, meta: 1 }),
  'sete-noites': (ctx) => ({ atual: melhorSequencia(ctx.registros), meta: 7 }),
  explorer: (ctx) => ({ atual: daCategoria(ctx, (q) => q.categoria === 'rua-sol').length, meta: 5 }),
  social: (ctx) => ({ atual: daCategoria(ctx, (q) => q.social >= 4).length, meta: 5 }),
  hard: (ctx) => ({ atual: ctx.registros.filter((r) => r.modo === 'hard').length, meta: 3 }),
  'todas-cats': (ctx) => {
    const porId = new Map(ctx.quests.map((q) => [q.id, q]))
    const cats = new Set(ctx.registros.map((r) => porId.get(r.questId)?.categoria).filter(Boolean))
    return { atual: cats.size, meta: 12 }
  },
  'campanha-musical': (ctx) => {
    const musical = ctx.quests.find((q) => q.id === 'desafio-musical')
    const feitas = new Set(
      ctx.registros.filter((r) => r.questId === 'desafio-musical' && r.subIndex !== undefined).map((r) => r.subIndex),
    )
    return { atual: feitas.size, meta: musical?.sub_quests.length || 9 }
  },
  criadora: (ctx) => ({ atual: ctx.quests.filter((q) => q.origem === 'minha').length, meta: 3 }),
}

export function progressoSelo(id: string, ctx: ContextoSelos): ProgressoSelo {
  const regra = REGRAS_SELOS[id]
  return regra ? regra(ctx) : { atual: 0, meta: 1 }
}

export function selosGanhos(ctx: ContextoSelos): string[] {
  return Object.keys(REGRAS_SELOS).filter((id) => {
    const p = REGRAS_SELOS[id](ctx)
    return p.atual >= p.meta
  })
}
