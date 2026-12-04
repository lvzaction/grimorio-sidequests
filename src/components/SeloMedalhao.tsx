import { Estrela8, IconeCategoria, IconesNav } from './Icones'

const emblemas: Record<string, React.ReactNode> = {
  'primeira-quest': <Estrela8 />,
  'sete-noites': <span className="emblema-texto">VII</span>,
  explorer: <IconeCategoria id="rua-sol" />,
  social: <IconeCategoria id="social" />,
  hard: (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
      <path d="M24 6c2 8 12 12 12 24a12 12 0 0 1-24 0c0-6 3-9 5-11 0 4 2 6 4 6 0-7 1-13 3-19z" />
      <path d="M24 42a5 5 0 0 1-5-5c0-4 5-8 5-8s5 4 5 8a5 5 0 0 1-5 5z" fill="url(#hachura)" />
    </svg>
  ),
  'todas-cats': IconesNav.tomos,
  'campanha-musical': <IconeCategoria id="musica" />,
  criadora: IconesNav.diario,
}

export function SeloMedalhao({ id, ganho, grande }: { id: string; ganho: boolean; grande?: boolean }) {
  return (
    <span className={`medalhao${ganho ? ' ganho' : ''}${grande ? ' grande' : ''}`} aria-hidden>
      <svg className="medalhao-raios" viewBox="-50 -50 100 100">
        {Array.from({ length: 32 }, (_, i) => {
          const a = (i / 32) * Math.PI * 2
          const r = i % 2 ? 44 : 48
          return <line key={i} x1={40 * Math.cos(a)} y1={40 * Math.sin(a)} x2={r * Math.cos(a)} y2={r * Math.sin(a)} />
        })}
      </svg>
      <span className="medalhao-disco">{emblemas[id]}</span>
    </span>
  )
}
