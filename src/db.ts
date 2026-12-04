import Dexie, { type EntityTable } from 'dexie'
import type { Banco, Meta, Quest, Registro, SeloGanho, Sorteio } from './types'

export class GrimorioDB extends Dexie {
  quests!: EntityTable<Quest, 'id'>
  sorteios!: EntityTable<Sorteio, 'data'>
  registros!: EntityTable<Registro, 'id'>
  selos!: EntityTable<SeloGanho, 'seloId'>
  meta!: EntityTable<Meta, 'chave'>

  constructor(nome = 'grimorio') {
    super(nome)
    this.version(1).stores({
      quests: 'id, categoria, origem',
      sorteios: 'data, questId, status',
      registros: 'id, questId, data',
      selos: 'seloId, data',
      meta: 'chave',
    })
  }
}

export const db = new GrimorioDB()

/**
 * Coloca o banco inicial no IndexedDB. Roda a cada abertura, mas só grava quando a
 * `versao` do JSON é maior que a última aplicada. Quests do JSON são atualizadas
 * mantendo o liga/desliga (`ativa`) que a pessoa escolheu; quests próprias nunca são tocadas.
 */
export async function aplicarSeed(banco: Banco, base: GrimorioDB = db): Promise<boolean> {
  return base.transaction('rw', base.quests, base.meta, async () => {
    const atual = (await base.meta.get('seedVersao'))?.valor as number | undefined
    if (atual !== undefined && atual >= banco.versao) return false

    const existentes = new Map((await base.quests.toArray()).map((q) => [q.id, q]))
    const novas = banco.quests.map((q) => {
      const antes = existentes.get(q.id)
      return antes?.ativa === false ? { ...q, ativa: false } : q
    })
    await base.quests.bulkPut(novas)
    await base.meta.put({ chave: 'seedVersao', valor: banco.versao })
    return true
  })
}

/** Pede ao navegador para não apagar os dados quando faltar espaço. */
/** Pede ao navegador para não apagar os dados. Devolve se ficou protegido. */
export async function pedirPersistencia(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    return (await navigator.storage.persisted()) || (await navigator.storage.persist())
  } catch {
    return false /* sem suporte: segue normal */
  }
}

export async function lerMeta<T>(chave: string): Promise<T | undefined> {
  return (await db.meta.get(chave))?.valor as T | undefined
}

export async function gravarMeta(chave: string, valor: unknown): Promise<void> {
  await db.meta.put({ chave, valor })
}
