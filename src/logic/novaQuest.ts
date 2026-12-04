import { normalizar } from '../lib/texto'
import type { CategoriaId, Estrelas, Quest } from '../types'

/** O que o formulário edita: listas viram texto, uma linha por item. */
export type Rascunho = {
  titulo: string
  categoria: CategoriaId | ''
  descricao: string
  tempo_min: number
  custo: Estrelas
  social: Estrelas
  dificuldade: Estrelas
  energia: Quest['energia']
  lugar: Quest['lugar']
  companhia: Quest['companhia']
  clima: Quest['clima']
  objetivo: string
  materiais: string
  passos: string
  modo_facil: string
  modo_hard: string
  registro: string
  tags: string
}

export function rascunhoVazio(): Rascunho {
  return {
    titulo: '', categoria: '', descricao: '', tempo_min: 60,
    custo: 1, social: 1, dificuldade: 2,
    energia: 'media', lugar: 'tanto-faz', companhia: 'tanto-faz', clima: 'qualquer',
    objetivo: '', materiais: '', passos: '', modo_facil: '', modo_hard: '', registro: '', tags: '',
  }
}

export function rascunhoDe(q: Quest): Rascunho {
  return {
    ...rascunhoVazio(),
    ...q,
    lugar: q.lugar === 'qualquer' ? 'tanto-faz' : q.lugar,
    materiais: q.materiais.join('\n'),
    passos: q.passos.join('\n'),
    tags: q.tags.join(', '),
  }
}

export function slugificar(texto: string): string {
  return normalizar(texto).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'quest'
}

const linhas = (s: string) => s.split('\n').map((l) => l.trim()).filter(Boolean)

export function validarRascunho(r: Rascunho): string[] {
  const erros: string[] = []
  if (!r.titulo.trim()) erros.push('Dê um título para a quest.')
  if (!r.categoria) erros.push('Escolha o tomo (categoria).')
  if (!r.descricao.trim()) erros.push('Escreva uma descrição curta.')
  if (!(r.tempo_min > 0)) erros.push('O tempo precisa ser maior que zero.')
  return erros
}

/** Monta a quest própria. `idExistente` mantém o id ao editar; `sufixo` evita colisão ao criar. */
export function montarQuest(r: Rascunho, opcoes: { idExistente?: string; sufixo: string; ativa?: boolean }): Quest {
  return {
    id: opcoes.idExistente ?? `minha-${slugificar(r.titulo)}-${opcoes.sufixo}`,
    titulo: r.titulo.trim(),
    categoria: r.categoria as CategoriaId,
    descricao: r.descricao.trim(),
    custo: r.custo,
    social: r.social,
    dificuldade: r.dificuldade,
    tempo_min: Math.round(r.tempo_min),
    energia: r.energia,
    lugar: r.lugar,
    companhia: r.companhia,
    clima: r.clima,
    materiais: linhas(r.materiais),
    objetivo: r.objetivo.trim(),
    passos: linhas(r.passos),
    modo_facil: r.modo_facil.trim(),
    modo_hard: r.modo_hard.trim(),
    registro: r.registro.trim(),
    tags: r.tags.split(',').map((t) => t.trim()).filter(Boolean),
    origem: 'minha',
    sub_quests: [],
    skills: [],
    ...(opcoes.ativa === false ? { ativa: false } : {}),
  }
}
