import { href, type Rota } from '../lib/rota'
import { Estrela8, IconesNav } from './Icones'

const itens: { tela: keyof typeof IconesNav; nome: string }[] = [
  { tela: 'inicio', nome: 'Início' },
  { tela: 'tomos', nome: 'Tomos' },
  { tela: 'diario', nome: 'Diário' },
  { tela: 'selos', nome: 'Selos' },
]

export function BarraInferior({ atual }: { atual: Rota['tela'] }) {
  const link = (i: (typeof itens)[number]) => (
    <a key={i.tela} href={href(i.tela)} className="nav-item" aria-current={atual === i.tela ? 'page' : undefined}>
      {IconesNav[i.tela]}
      <span>{i.nome}</span>
    </a>
  )
  return (
    <nav className="barra" aria-label="Navegação principal">
      {itens.slice(0, 2).map(link)}
      <a href={href('inicio')} className="nav-sortear" aria-label="Sortear a quest do dia">
        <span className="losango-grande">
          <Estrela8 className="estrela-nav" />
        </span>
      </a>
      {itens.slice(2).map(link)}
    </nav>
  )
}
