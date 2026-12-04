import { BarraInferior } from './components/BarraInferior'
import { Defs, Textura } from './components/Textura'
import { useRota } from './lib/rota'
import { EmBreve } from './screens/EmBreve'
import { Inicio } from './screens/Inicio'
import { Tomos } from './screens/Tomos'

export default function App() {
  const rota = useRota()
  return (
    <>
      <Defs />
      <main className="app">
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'tomos' && <Tomos categoria={rota.param} />}
        {rota.tela === 'diario' && <EmBreve titulo="Diário" fase={3} />}
        {rota.tela === 'selos' && <EmBreve titulo="Selos" fase={4} />}
      </main>
      <BarraInferior atual={rota.tela} />
      <Textura />
    </>
  )
}
