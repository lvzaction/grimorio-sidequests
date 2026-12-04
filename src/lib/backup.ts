import { aplicarSeed, type GrimorioDB } from '../db'
import { banco } from '../data/banco'
import type { Meta, Quest, Registro, SeloGanho, Sorteio } from '../types'

export const FORMATO_BACKUP = 1
/** Dados guardados em `meta` que não vão para o backup (cache que se refaz sozinho). */
const META_FORA = new Set(['clima'])

type FotoTexto = { tipo: string; base64: string }
type RegistroTexto = Omit<Registro, 'fotos'> & { fotos: FotoTexto[] }

export type Backup = {
  app: 'grimorio-sidequests'
  formato: number
  exportadoEm: string
  quests: Quest[]
  sorteios: Sorteio[]
  registros: RegistroTexto[]
  selos: SeloGanho[]
  meta: Meta[]
}

export async function blobParaTexto(b: Blob): Promise<FotoTexto> {
  const bytes = new Uint8Array(await b.arrayBuffer())
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return { tipo: b.type || 'image/jpeg', base64: btoa(bin) }
}

export function textoParaBlob(f: FotoTexto): Blob {
  const bin = atob(f.base64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new Blob([bytes], { type: f.tipo })
}

export async function exportarBackup(base: GrimorioDB, agora = new Date()): Promise<Backup> {
  const [quests, sorteios, registros, selos, meta] = await Promise.all([
    base.quests.toArray(),
    base.sorteios.toArray(),
    base.registros.toArray(),
    base.selos.toArray(),
    base.meta.toArray(),
  ])
  return {
    app: 'grimorio-sidequests',
    formato: FORMATO_BACKUP,
    exportadoEm: agora.toISOString(),
    quests,
    sorteios,
    registros: await Promise.all(registros.map(async (r) => ({ ...r, fotos: await Promise.all(r.fotos.map(blobParaTexto)) }))),
    selos,
    meta: meta.filter((m) => !META_FORA.has(m.chave)),
  }
}

/** Confere se o arquivo é um backup deste app antes de apagar qualquer coisa. */
export function validarBackup(x: unknown): Backup {
  const b = x as Partial<Backup> | null
  if (!b || typeof b !== 'object' || b.app !== 'grimorio-sidequests') throw new Error('Esse arquivo não é um backup do Grimório.')
  if (typeof b.formato !== 'number' || b.formato > FORMATO_BACKUP) throw new Error('Esse backup é de uma versão mais nova do app. Atualize o app e tente de novo.')
  for (const k of ['quests', 'sorteios', 'registros', 'selos', 'meta'] as const) {
    if (!Array.isArray(b[k])) throw new Error('O backup está incompleto ou corrompido.')
  }
  return b as Backup
}

export type ResumoBackup = { quests: number; registros: number; fotos: number; exportadoEm: string }
export function resumirBackup(b: Backup): ResumoBackup {
  return {
    quests: b.quests.filter((q) => q.origem === 'minha').length,
    registros: b.registros.length,
    fotos: b.registros.reduce((n, r) => n + r.fotos.length, 0),
    exportadoEm: b.exportadoEm,
  }
}

/** Substitui tudo pelo conteúdo do backup, numa transação só: ou entra tudo, ou nada muda. */
export async function importarBackup(base: GrimorioDB, b: Backup): Promise<void> {
  const registros: Registro[] = b.registros.map((r) => ({ ...r, fotos: r.fotos.map(textoParaBlob) }))
  await base.transaction('rw', [base.quests, base.sorteios, base.registros, base.selos, base.meta], async () => {
    await Promise.all([base.quests.clear(), base.sorteios.clear(), base.registros.clear(), base.selos.clear(), base.meta.clear()])
    await base.quests.bulkPut(b.quests)
    await base.sorteios.bulkPut(b.sorteios)
    await base.registros.bulkPut(registros)
    await base.selos.bulkPut(b.selos)
    await base.meta.bulkPut(b.meta)
  })
  // Se o backup veio de um banco inicial mais antigo, traz as quests novas sem perder nada.
  await aplicarSeed(banco, base)
}
