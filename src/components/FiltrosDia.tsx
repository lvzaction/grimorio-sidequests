import { OPCOES_CUSTO, OPCOES_TEMPO, alternar, contarFiltros } from '../logic/filtros'
import type { Filtros } from '../logic/sorteio'

type Props = { filtros: Filtros; onChange: (f: Filtros) => void }

export function FiltrosDia({ filtros, onChange }: Props) {
  const n = contarFiltros(filtros)
  const chip = <K extends keyof Filtros>(chave: K, valor: Filtros[K], nome: string) => {
    const ligado = valor === undefined ? filtros[chave] === undefined : filtros[chave] === valor
    return (
      <button key={nome} type="button" className="chip" aria-pressed={ligado} onClick={() => onChange(alternar(filtros, chave, valor))}>
        <span aria-hidden>{ligado ? '◆' : '◇'}</span> {nome}
      </button>
    )
  }
  return (
    <details className="filtros-dia">
      <summary>
        <span className="rotulo">◆ Filtros do dia</span>
        <span className="filtros-resumo">{n === 0 ? 'nenhum' : n === 1 ? '1 ligado' : `${n} ligados`}</span>
      </summary>
      <Linha nome="Tempo">{OPCOES_TEMPO.map((o) => chip('tempoMax', o.valor, o.nome))}</Linha>
      <Linha nome="Energia">
        {chip('energia', 'baixa', 'baixa')}
        {chip('energia', 'media', 'média')}
        {chip('energia', 'alta', 'alta')}
      </Linha>
      <Linha nome="Custo">{OPCOES_CUSTO.map((o) => chip('custoMax', o.valor, o.nome))}</Linha>
      <Linha nome="Lugar">
        {chip('lugar', 'casa', 'em casa')}
        {chip('lugar', 'rua', 'na rua')}
      </Linha>
      <Linha nome="Companhia">
        {chip('companhia', 'sozinha', 'sozinha')}
        {chip('companhia', 'acompanhada', 'com alguém')}
      </Linha>
      {n > 0 && (
        <button type="button" className="botao-texto filtros-limpar" onClick={() => onChange({})}>
          Limpar filtros
        </button>
      )}
    </details>
  )
}

function Linha({ nome, children }: { nome: string; children: React.ReactNode }) {
  return (
    <div className="filtros-linha" role="group" aria-label={nome}>
      <span className="filtros-nome">{nome}</span>
      <div className="chips">{children}</div>
    </div>
  )
}
