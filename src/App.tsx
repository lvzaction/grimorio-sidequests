import { BarraInferior } from './components/BarraInferior'
import { Defs, Textura } from './components/Textura'
import { useRota } from './lib/rota'
import { useTemaDoSistema } from './lib/tema'
import { Concluir } from './screens/Concluir'
import { Config } from './screens/Config'
import { Diario } from './screens/Diario'
import { Ficha } from './screens/Ficha'
import { Selos } from './screens/Selos'
import { VigiaSelos } from './components/VigiaSelos'
import { Inicio } from './screens/Inicio'
import { NovaQuest } from './screens/NovaQuest'
import { Tomos } from './screens/Tomos'

export default function App() {
  const rota = useRota()
  useTemaDoSistema()
  return (
    <>
      <Defs />
      <main className="app">
        {rota.tela === 'inicio' && <Inicio />}
        {rota.tela === 'tomos' && <Tomos categoria={rota.param} />}
        {rota.tela === 'quest' && <Ficha key={rota.param} id={rota.param} />}
        {rota.tela === 'concluir' && <Concluir key={rota.param} id={rota.param} />}
        {rota.tela === 'nova' && <NovaQuest key={rota.param ?? 'nova'} id={rota.param} />}
        {rota.tela === 'config' && <Config />}
        {rota.tela === 'diario' && <Diario />}
        {rota.tela === 'selos' && <Selos />}
      </main>
      <BarraInferior atual={rota.tela} />
      <VigiaSelos />
      <Textura />
    </>
  )
}
