import { nomeCategoria, numeralCategoria } from '../data/banco'
import { formatarTempo } from '../lib/texto'
import type { Quest } from '../types'
import { Estrela8, IconeCategoria } from './Icones'

type Props = { quest?: Quest; subIndex?: number; revelada: boolean }

/** Carta de tarô 2:3. Gira em Y entre o verso hachurado e a frente. */
export function Carta({ quest, subIndex, revelada }: Props) {
  return (
    <div className="carta-cena">
      <div className={`carta${revelada && quest ? ' revelada' : ''}`}>
        <div className="carta-face carta-verso" aria-hidden={revelada}>
          <div className="verso-moldura">
            <span className="verso-losango">
              <Estrela8 className="verso-estrela" />
            </span>
            <span className="verso-kanji" lang="ja">今日の冒険</span>
          </div>
        </div>
        <div className="carta-face carta-frente" aria-hidden={!revelada}>
          {quest && <Frente quest={quest} subIndex={subIndex} />}
        </div>
      </div>
    </div>
  )
}

function Frente({ quest, subIndex }: { quest: Quest; subIndex?: number }) {
  const sub = subIndex !== undefined ? quest.sub_quests[subIndex] : undefined
  return (
    <div className="frente-moldura">
      <p className="frente-numeral">{numeralCategoria(quest.categoria)}</p>
      <div className="frente-janela">
        <Raios />
        <span className="frente-medalhao">
          <IconeCategoria id={quest.categoria} className="frente-icone" />
        </span>
        <Nuvens />
      </div>
      <p className="frente-categoria">{nomeCategoria(quest.categoria)}</p>
      <div className="frente-cartela">
        <span className="cartela-estrela" aria-hidden>✦</span>
        <h2>{quest.titulo}</h2>
        <span className="cartela-estrela" aria-hidden>✦</span>
      </div>
      {sub && (
        <p className="frente-sub">
          {subIndex! + 1}/{quest.sub_quests.length} · {sub}
        </p>
      )}
      <p className="frente-tempo">{formatarTempo(quest.tempo_min)}</p>
    </div>
  )
}

function Raios() {
  const n = 72
  return (
    <svg className="raios" viewBox="-100 -100 200 200" aria-hidden>
      <defs>
        <radialGradient id="raios-mascara-grad">
          <stop offset="0.28" stopColor="#000" />
          <stop offset="0.4" stopColor="#fff" />
          <stop offset="0.85" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id="raios-mascara">
          <rect x="-100" y="-100" width="200" height="200" fill="url(#raios-mascara-grad)" />
        </mask>
      </defs>
      <g mask="url(#raios-mascara)">
        <g className="raios-giro">
          {Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2
            return (
              <line key={i} x1="0" y1="0" x2={100 * Math.cos(a)} y2={100 * Math.sin(a)} strokeWidth={i % 2 ? 0.5 : 1.1} />
            )
          })}
        </g>
      </g>
    </svg>
  )
}

function Nuvens() {
  const fileira = (y: number, desloc: number, r: number) =>
    Array.from({ length: 9 }, (_, i) => {
      const cx = -10 + desloc + i * r * 2
      return (
        <g key={`${y}-${i}`}>
          <path d={`M${cx - r} ${y} a${r} ${r} 0 0 1 ${r * 2} 0 z`} />
          <path d={`M${cx - r * 0.62} ${y} a${r * 0.62} ${r * 0.62} 0 0 1 ${r * 1.24} 0`} fill="none" />
          <path d={`M${cx - r * 0.28} ${y} a${r * 0.28} ${r * 0.28} 0 0 1 ${r * 0.56} 0`} fill="none" />
        </g>
      )
    })
  return (
    <svg className="nuvens" viewBox="0 0 200 40" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {fileira(30, 0, 13)}
      {fileira(40, 13, 13)}
    </svg>
  )
}
