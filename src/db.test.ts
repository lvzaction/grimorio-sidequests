import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { GrimorioDB, aplicarSeed } from './db'
import { banco } from './data/banco'
import type { Banco } from './types'

let n = 0
const bases: GrimorioDB[] = []
function novaBase() {
  const b = new GrimorioDB(`teste-${n++}`)
  bases.push(b)
  return b
}
afterEach(async () => {
  for (const b of bases.splice(0)) await b.delete()
})

describe('banco inicial', () => {
  it('tem 58 quests em 12 categorias, todas com categoria válida', () => {
    expect(banco.quests).toHaveLength(58)
    expect(Object.keys(banco.categorias)).toHaveLength(12)
    for (const q of banco.quests) expect(banco.categorias[q.categoria]).toBeDefined()
    expect(new Set(banco.quests.map((q) => q.id)).size).toBe(58)
  })
})

describe('aplicarSeed', () => {
  it('grava as quests na primeira abertura e não repete', async () => {
    const b = novaBase()
    expect(await aplicarSeed(banco, b)).toBe(true)
    expect(await b.quests.count()).toBe(58)
    expect(await aplicarSeed(banco, b)).toBe(false)
  })

  it('numa versão nova, mantém quest desligada e quest própria', async () => {
    const b = novaBase()
    await aplicarSeed(banco, b)
    await b.quests.update('picnic', { ativa: false })
    await b.quests.add({ ...banco.quests[0], id: 'minha-1', origem: 'minha' })

    const v2: Banco = {
      ...banco,
      versao: banco.versao + 1,
      quests: banco.quests.map((q) => (q.id === 'picnic' ? { ...q, titulo: 'Piquenique' } : q)),
    }
    expect(await aplicarSeed(v2, b)).toBe(true)
    const picnic = await b.quests.get('picnic')
    expect(picnic?.titulo).toBe('Piquenique')
    expect(picnic?.ativa).toBe(false)
    expect(await b.quests.get('minha-1')).toBeDefined()
  })
})
