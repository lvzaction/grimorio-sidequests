export type CategoriaId =
  | 'cozinha' | 'criativa' | 'rua-sol' | 'gentileza' | 'reflexao' | 'musica'
  | 'projeto' | 'social' | 'cinema' | 'corpo' | 'idiomas' | 'casa'

export type Estrelas = 1 | 2 | 3 | 4 | 5

export type Quest = {
  id: string
  titulo: string
  categoria: CategoriaId
  descricao: string
  custo: Estrelas
  social: Estrelas
  dificuldade: Estrelas
  tempo_min: number
  energia: 'baixa' | 'media' | 'alta'
  /** "tanto-faz" e "qualquer" significam a mesma coisa: servem em casa e na rua. */
  lugar: 'casa' | 'rua' | 'tanto-faz' | 'qualquer'
  companhia: 'sozinha' | 'acompanhada' | 'tanto-faz'
  clima: 'sol' | 'chuva' | 'qualquer'
  materiais: string[]
  objetivo: string
  passos: string[]
  modo_facil: string
  modo_hard: string
  registro: string
  tags: string[]
  origem: 'print' | 'nova' | 'minha'
  sub_quests: string[]
  skills: string[]
  ativa?: boolean
}

export type StatusSorteio = 'sorteada' | 'aceita' | 'concluida' | 'pulada'

export type Sorteio = {
  data: string // YYYY-MM-DD local, chave
  questId: string
  subIndex?: number
  trocou: boolean
  status: StatusSorteio
  aceitaEm?: string // YYYY-MM-DD; a quest aceita fica aberta até 3 dias
  /** a carta que saiu antes do re-sorteio */
  anterior?: { questId: string; subIndex?: number }
}

export type Registro = {
  id: string
  questId: string
  subIndex?: number
  data: string
  modo: 'facil' | 'normal' | 'hard'
  nota: Estrelas
  texto: string
  fotos: Blob[]
}

export type SeloGanho = { seloId: string; data: string }

export type SeloDef = { id: string; nome: string; regra: string }

export type Meta = { chave: string; valor: unknown }

export type Banco = {
  versao: number
  categorias: Record<CategoriaId, string>
  selos: SeloDef[]
  quests: Quest[]
}
