import { describe, expect, it } from 'vitest'
import { banco } from '../data/banco'
import { montarQuest, rascunhoDe, rascunhoVazio, slugificar, validarRascunho } from './novaQuest'

describe('nova quest', () => {
  it('slug sem acento e sem símbolos', () => {
    expect(slugificar('  Café às 6h — na Praia! ')).toBe('cafe-as-6h-na-praia')
    expect(slugificar('???')).toBe('quest')
  })

  it('pede título, tomo e descrição', () => {
    expect(validarRascunho(rascunhoVazio())).toHaveLength(3)
    expect(validarRascunho({ ...rascunhoVazio(), titulo: 'X', categoria: 'casa', descricao: 'Y' })).toEqual([])
  })

  it('monta a quest própria com listas a partir das linhas', () => {
    const q = montarQuest(
      { ...rascunhoVazio(), titulo: 'Horta na Janela', categoria: 'casa', descricao: 'Plante algo.', passos: 'Comprar sementes\n\n  Plantar  \n', tags: 'plantas, casa,' },
      { sufixo: 'ab12' },
    )
    expect(q.id).toBe('minha-horta-na-janela-ab12')
    expect(q.origem).toBe('minha')
    expect(q.passos).toEqual(['Comprar sementes', 'Plantar'])
    expect(q.tags).toEqual(['plantas', 'casa'])
    expect(q.sub_quests).toEqual([])
  })

  it('editar mantém o id e o liga/desliga', () => {
    const original = montarQuest({ ...rascunhoVazio(), titulo: 'A', categoria: 'casa', descricao: 'B' }, { sufixo: '1' })
    const editada = montarQuest({ ...rascunhoDe(original), titulo: 'A nova' }, { idExistente: original.id, sufixo: '2', ativa: false })
    expect(editada.id).toBe(original.id)
    expect(editada.titulo).toBe('A nova')
    expect(editada.ativa).toBe(false)
  })

  it('ida e volta de uma quest do banco preserva os campos', () => {
    const q = banco.quests.find((x) => x.id === 'mini-padaria')!
    const volta = montarQuest(rascunhoDe(q), { idExistente: q.id, sufixo: '' })
    expect({ ...volta, origem: q.origem }).toEqual(q)
  })
})
