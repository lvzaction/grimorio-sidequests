import { Moldura } from '../components/Moldura'

export function EmBreve({ titulo, fase }: { titulo: string; fase: number }) {
  return (
    <>
      <header className="titulo-tela">
        <h1>{titulo}</h1>
      </header>
      <Moldura>
        <p className="rotulo">◆ Fase {fase}</p>
        <h2>Estas páginas ainda estão em branco.</h2>
      </Moldura>
    </>
  )
}
