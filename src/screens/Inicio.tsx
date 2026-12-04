import { Estrela8 } from '../components/Icones'
import { Moldura } from '../components/Moldura'
import { saudacao } from '../lib/data'
import { href } from '../lib/rota'

export function Inicio() {
  return (
    <>
      <header className="cabecalho">
        <span className="losango" aria-hidden>
          <Estrela8 className="losango-estrela" />
        </span>
        <div>
          <h1>Grimório</h1>
          <p className="sub">
            <span lang="ja">魔法の手帖</span> · Diário de tinta
          </p>
        </div>
      </header>
      <p className="saudacao">{saudacao()}, aprendiz</p>
      <p className="frase">A tinta ainda está fresca.</p>
      <Moldura>
        <p className="rotulo">◆ Em breve · fase 2</p>
        <h2>A carta do dia ainda dorme.</h2>
        <p>O sorteio chega na próxima fase. Enquanto isso, folheie os tomos.</p>
        <a className="botao" href={href('tomos')}>
          Abrir os tomos →
        </a>
      </Moldura>
    </>
  )
}
