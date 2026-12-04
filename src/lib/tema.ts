import { useEffect, useState } from 'react'

export type EscolhaTema = 'auto' | 'dia' | 'noite'
const CHAVE = 'grimorio-tema'
const COR_BARRA = { dia: '#2f2216', noite: '#0e0d0b' }

/** "auto" segue o aparelho (modo escuro do sistema). */
export function temaEfetivo(escolha: EscolhaTema, sistemaEscuro: boolean): 'dia' | 'noite' {
  if (escolha === 'auto') return sistemaEscuro ? 'noite' : 'dia'
  return escolha
}

export function lerEscolha(): EscolhaTema {
  const v = localStorage.getItem(CHAVE)
  return v === 'dia' || v === 'noite' ? v : 'auto'
}

const escuro = () => window.matchMedia('(prefers-color-scheme: dark)')

export function aplicarTema(escolha = lerEscolha()) {
  const t = temaEfetivo(escolha, escuro().matches)
  document.documentElement.dataset.tema = t
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COR_BARRA[t])
}

/** Na raiz do app: reaplica quando o aparelho troca entre claro e escuro. */
export function useTemaDoSistema() {
  useEffect(() => {
    aplicarTema()
    const mq = escuro()
    const mudou = () => aplicarTema()
    mq.addEventListener('change', mudou)
    return () => mq.removeEventListener('change', mudou)
  }, [])
}

/** Escolha do tema, guardada neste aparelho (é preferência de tela, não vai no backup). */
export function useEscolhaTema(): [EscolhaTema, (e: EscolhaTema) => void] {
  const [escolha, setEscolha] = useState(lerEscolha)
  return [
    escolha,
    (e) => {
      if (e === 'auto') localStorage.removeItem(CHAVE)
      else localStorage.setItem(CHAVE, e)
      aplicarTema(e)
      setEscolha(e)
    },
  ]
}
