import 'fake-indexeddb/auto'
import { afterEach, describe, expect, it } from 'vitest'
import { banco } from '../data/banco'
import { GrimorioDB, aplicarSeed } from '../db'
import { blobParaTexto, exportarBackup, importarBackup, resumirBackup, textoParaBlob, validarBackup } from './backup'

let n = 0
const bases: GrimorioDB[] = []
const nova = () => {
  const b = new GrimorioDB(`backup-${n++}`)
  bases.push(b)
  return b
}
afterEach(async () => {
  for (const b of bases.splice(0)) await b.delete()
})

describe('fotos em texto', () => {
  it('ida e volta preserva os bytes e o tipo', async () => {
    const bytes = new Uint8Array(100_000).map((_, i) => (i * 37) % 256)
    const volta = textoParaBlob(await blobParaTexto(new Blob([bytes], { type: 'image/jpeg' })))
    expect(volta.type).toBe('image/jpeg')
    expect(new Uint8Array(await volta.arrayBuffer())).toEqual(bytes)
  })
})

describe('validarBackup', () => {
  it('recusa arquivo de outro app ou incompleto', () => {
    expect(() => validarBackup({ foo: 1 })).toThrow('não é um backup')
    expect(() => validarBackup(null)).toThrow()
    expect(() => validarBackup({ app: 'grimorio-sidequests', formato: 1, quests: [] })).toThrow('incompleto')
    expect(() => validarBackup({ app: 'grimorio-sidequests', formato: 99 })).toThrow('versão mais nova')
  })
})

describe('exportar e importar', () => {
  it('restaura tudo noutro aparelho', async () => {
    const a = nova()
    await aplicarSeed(banco, a)
    await a.quests.update('picnic', { ativa: false })
    await a.quests.add({ ...banco.quests[0], id: 'minha-x', titulo: 'Minha', origem: 'minha' })
    await a.sorteios.put({ data: '2026-12-04', questId: 'minha-x', trocou: false, status: 'aceita', aceitaEm: '2026-12-04' })
    await a.registros.put({ id: 'r1', questId: 'feira-livre', data: '2026-12-03', modo: 'hard', nota: 5, texto: 'manga!', fotos: [] })
    await a.selos.put({ seloId: 'primeira-quest', data: '2026-12-03' })
    await a.meta.put({ chave: 'filtros', valor: { tempoMax: 30 } })
    await a.meta.put({ chave: 'clima', valor: { chuva: true, em: 1 } })

    // passa por JSON, como no arquivo de verdade
    const arquivo = JSON.parse(JSON.stringify(await exportarBackup(a, new Date('2026-12-04T12:00:00Z'))))
    const backup = validarBackup(arquivo)
    expect(resumirBackup(backup)).toEqual({ quests: 1, registros: 1, fotos: 0, exportadoEm: '2026-12-04T12:00:00.000Z' })

    const b = nova()
    await aplicarSeed(banco, b)
    await b.registros.put({ id: 'antigo', questId: 'picnic', data: '2026-01-01', modo: 'normal', nota: 3, texto: '', fotos: [] })
    await importarBackup(b, backup)

    expect(await b.quests.count()).toBe(59)
    expect((await b.quests.get('picnic'))?.ativa).toBe(false)
    expect((await b.registros.toArray()).map((r) => r.id)).toEqual(['r1'])
    expect((await b.sorteios.get('2026-12-04'))?.status).toBe('aceita')
    expect(await b.selos.count()).toBe(1)
    expect((await b.meta.get('filtros'))?.valor).toEqual({ tempoMax: 30 })
    expect(await b.meta.get('clima')).toBeUndefined()
  })
})
