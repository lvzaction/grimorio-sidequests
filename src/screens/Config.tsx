import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ClimaSelo, type EstadoClima } from '../components/ClimaSelo'
import { Moldura } from '../components/Moldura'
import { gravarMeta, lerMeta } from '../db'
import { CONFIG_PADRAO, obterClima, type Config as TipoConfig } from '../lib/clima'
import { voltar } from '../lib/rota'

export function Config() {
  const config = useLiveQuery(async () => ({ ...CONFIG_PADRAO, ...(await lerMeta<TipoConfig>('config')) }), [])
  const [teste, setTeste] = useState<EstadoClima>({ tipo: 'desligado' })
  if (!config) return <p className="carregando">Abrindo…</p>

  async function mudarClima(ligado: boolean) {
    await gravarMeta('config', { ...config, climaLigado: ligado })
    if (!ligado) return setTeste({ tipo: 'desligado' })
    setTeste({ tipo: 'buscando' })
    try {
      setTeste({ tipo: 'ok', clima: await obterClima(true) })
    } catch (e) {
      const negado = e instanceof GeolocationPositionError && e.code === e.PERMISSION_DENIED
      setTeste({ tipo: 'erro', msg: negado ? 'O navegador negou a localização. Libere nas permissões do site e tente de novo.' : 'Não consegui ler o céu agora. Tento de novo quando abrir o Início.' })
    }
  }

  return (
    <>
      <button className="voltar" onClick={voltar}>
        ← Voltar
      </button>
      <header className="titulo-tela">
        <h1>Ajustes</h1>
      </header>

      <section className="ajuste">
        <div className="ajuste-linha">
          <div>
            <h2>Clima do dia</h2>
            <p>Em dia de chuva, quests que pedem sol não são sorteadas.</p>
          </div>
          <label className="chave">
            <input type="checkbox" checked={config.climaLigado} onChange={(e) => mudarClima(e.target.checked)} />
            <span className="sr-only">Usar o clima no sorteio</span>
          </label>
        </div>
        <p className="ajuste-nota">
          Usa a localização do aparelho, arredondada para cerca de 1 km, só para perguntar o tempo ao Open-Meteo (gratuito, sem
          conta). A posição não fica guardada.
        </p>
        <ClimaSelo estado={teste} />
      </section>

      <Moldura>
        <p className="rotulo">◆ Fase 6</p>
        <h2>Backup chega na próxima fase.</h2>
        <p>Exportar e importar tudo (quests, diário e fotos) num arquivo só.</p>
      </Moldura>
    </>
  )
}
