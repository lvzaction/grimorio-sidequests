import type { CategoriaId } from '../types'

type P = { className?: string }
const base = {
  viewBox: '0 0 48 48',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}
const H = 'url(#hachura)'

const desenhos: Record<CategoriaId, React.ReactNode> = {
  cozinha: (
    <>
      <path d="M8 22h32" strokeWidth="2.2" />
      <path d="M10 22c0 11 5 17 14 17s14-6 14-17" />
      <path d="M31 22h7c0 9-3 14-8 16 3-4 2-10 1-16z" fill={H} stroke="none" />
      <path d="M6 22a2 2 0 0 1 4 0M38 22a2 2 0 0 1 4 0" />
      <path d="M15 39l-3 4M33 39l3 4" />
      <path d="M18 17c-2-3 2-5 0-8M24 16c-2-3 2-5 0-9M30 17c-2-3 2-5 0-8" strokeWidth="1.3" />
    </>
  ),
  criativa: (
    <>
      <path d="M38 6L22 26" strokeWidth="3" />
      <path d="M22 26c-5-2-10 1-11 6-1 4-3 7-6 9 8 1 15-1 17-7 1-3 1-6 0-8z" fill={H} />
      <path d="M22 26c-5-2-10 1-11 6-1 4-3 7-6 9 8 1 15-1 17-7 1-3 1-6 0-8z" />
    </>
  ),
  'rua-sol': (
    <>
      <circle cx="24" cy="24" r="8" />
      <path d="M24 16a8 8 0 0 1 0 16z" fill={H} stroke="none" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6
        const r1 = 12, r2 = i % 2 ? 17 : 21
        return <line key={i} x1={24 + r1 * Math.cos(a)} y1={24 + r1 * Math.sin(a)} x2={24 + r2 * Math.cos(a)} y2={24 + r2 * Math.sin(a)} />
      })}
    </>
  ),
  gentileza: (
    <>
      <rect x="7" y="13" width="34" height="23" />
      <path d="M7 13l17 13 17-13" />
      <path d="M7 36l12-12M41 36L29 24" />
      <path d="M24 33c-4-3-6-5-4-7 1-1 3-1 4 1 1-2 3-2 4-1 2 2 0 4-4 7z" fill="currentColor" />
    </>
  ),
  reflexao: (
    <>
      <path d="M30 8a16 16 0 1 0 0 32a13 13 0 1 1 0-32z" fill={H} />
      <path d="M30 8a16 16 0 1 0 0 32a13 13 0 1 1 0-32z" />
      <path d="M38 10v8M34 14h8" />
    </>
  ),
  musica: (
    <>
      <path d="M18 34V12l20-4v22" />
      <path d="M18 17l20-4" />
      <ellipse cx="13" cy="34" rx="5" ry="4" fill="currentColor" />
      <ellipse cx="33" cy="30" rx="5" ry="4" fill="currentColor" />
    </>
  ),
  projeto: (
    <>
      <path d="M24 6l16 9v18l-16 9-16-9V15z" />
      <path d="M8 15l16 9 16-9M24 24v18" />
      <path d="M24 24l16-9v18l-16 9z" fill={H} />
    </>
  ),
  social: (
    <>
      <circle cx="18" cy="24" r="11" />
      <circle cx="30" cy="24" r="11" />
      <path d="M24 14.8a11 11 0 0 1 0 18.4a11 11 0 0 1 0-18.4z" fill={H} />
      <path d="M24 4v4M22 6h4" />
    </>
  ),
  cinema: (
    <>
      <rect x="8" y="20" width="32" height="20" />
      <path d="M8 20l2-9 31 6-1 3" />
      <path d="M14 12l3 7M22 13.5l3 7M30 15l3 7" />
      <rect x="8" y="20" width="32" height="5" fill={H} />
    </>
  ),
  corpo: (
    <>
      <path d="M10 38C10 20 22 9 40 8c0 18-11 30-30 30z" />
      <path d="M10 38C10 20 22 9 40 8 30 18 22 28 10 38z" fill={H} stroke="none" />
      <path d="M10 38L34 14" />
    </>
  ),
  idiomas: (
    <>
      <path d="M8 10h32v22H22l-8 7v-7H8z" />
      <text x="24" y="27.5" textAnchor="middle" fontSize="16" fill="currentColor" stroke="none" fontFamily="'Noto Serif JP', serif">
        あ
      </text>
    </>
  ),
  casa: (
    <>
      <path d="M8 22L24 9l16 13" />
      <path d="M12 19v20h24V19" />
      <path d="M24 9l16 13h-4l-12-9.5z" fill={H} />
      <path d="M20 39V29h8v10" />
    </>
  ),
}

export function IconeCategoria({ id, className }: { id: CategoriaId } & P) {
  return (
    <svg {...base} className={className}>
      {desenhos[id]}
    </svg>
  )
}

export function Estrela8({ className }: P) {
  const pts = Array.from({ length: 16 }, (_, i) => {
    const a = (i * Math.PI) / 8 - Math.PI / 2
    const r = i % 2 ? 4 : 11
    return `${12 + r * Math.cos(a)},${12 + r * Math.sin(a)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <polygon points={pts} fill="currentColor" />
    </svg>
  )
}

export const IconesNav = {
  inicio: (
    <svg {...base} viewBox="0 0 24 24">
      <path d="M12 2l10 10-10 10L2 12z" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  ),
  tomos: (
    <svg {...base} viewBox="0 0 24 24">
      <path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z" />
    </svg>
  ),
  diario: (
    <svg {...base} viewBox="0 0 24 24">
      <path d="M20 3C11 4 6 10 5 20M20 3c0 7-5 12-12 12" />
      <path d="M4 21l2-3" />
    </svg>
  ),
  selos: (
    <svg {...base} viewBox="0 0 24 24">
      <path d="M12 2l2 8 8 2-8 2-2 8-2-8-8-2 8-2z" />
    </svg>
  ),
}
