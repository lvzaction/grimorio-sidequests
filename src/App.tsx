import { saudacao } from './lib/data'

export default function App() {
  return (
    <main className="app">
      <header className="cabecalho">
        <span className="losango" aria-hidden>✶</span>
        <div>
          <h1>GRIMÓRIO</h1>
          <p className="sub">魔法の手帖 · DIÁRIO DE TINTA</p>
        </div>
      </header>
      <p className="saudacao">{saudacao()}, aprendiz</p>
      <p className="frase">A tinta ainda está fresca.</p>
      <section className="moldura">
        <p className="rotulo">◆ FASE 0 · INSTALÁVEL</p>
        <h2>O grimório está aberto.</h2>
        <p>As quests chegam na próxima fase.</p>
      </section>
    </main>
  )
}
