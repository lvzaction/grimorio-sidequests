import type { ReactNode } from 'react'

/** Moldura dupla do pergaminho: borda + outline com offset. */
export function Moldura({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`moldura ${className}`}>{children}</section>
}

export function Estrelinhas({ valor, rotulo }: { valor: number; rotulo: string }) {
  return (
    <span className="estrelinhas" aria-label={`${rotulo}: ${valor} de 5`} title={`${rotulo} ${valor}/5`}>
      <span className="estrelinhas-rotulo">{rotulo}</span>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={i < valor ? 'cheia' : 'vazia'}>◆</span>
      ))}
    </span>
  )
}
