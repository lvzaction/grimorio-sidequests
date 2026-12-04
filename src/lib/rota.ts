import { useEffect, useState } from 'react'

type Tela = 'inicio' | 'tomos' | 'diario' | 'selos' | 'quest' | 'concluir' | 'nova' | 'config'
export type Rota = { tela: Tela; param?: string }
const TELAS: Tela[] = ['tomos', 'diario', 'selos', 'quest', 'concluir', 'nova', 'config']

function ler(): Rota {
  const [, tela, param] = window.location.hash.replace(/^#/, '').split('/')
  if ((TELAS as string[]).includes(tela)) {
    return { tela: tela as Tela, param: param ? decodeURIComponent(param) : undefined }
  }
  return { tela: 'inicio' }
}

export function useRota(): Rota {
  const [rota, setRota] = useState(ler)
  useEffect(() => {
    const ouvir = () => {
      setRota(ler())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', ouvir)
    return () => window.removeEventListener('hashchange', ouvir)
  }, [])
  return rota
}

export function href(tela: Tela, param?: string): string {
  return tela === 'inicio' ? '#/' : `#/${tela}${param ? '/' + encodeURIComponent(param) : ''}`
}

export function irPara(tela: Tela, param?: string, substituir = false): void {
  const destino = href(tela, param)
  if (substituir) window.location.replace(destino)
  else window.location.hash = destino
}

/** Volta uma tela; se a pessoa abriu direto num link, vai pro Início. */
export function voltar(): void {
  if (window.history.length > 1) window.history.back()
  else irPara('inicio')
}
