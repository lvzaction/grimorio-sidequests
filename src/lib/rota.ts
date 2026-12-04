import { useEffect, useState } from 'react'

export type Rota = { tela: 'inicio' | 'tomos' | 'diario' | 'selos'; param?: string }

function ler(): Rota {
  const [, tela, param] = window.location.hash.replace(/^#/, '').split('/')
  if (tela === 'tomos' || tela === 'diario' || tela === 'selos') {
    return { tela, param: param ? decodeURIComponent(param) : undefined }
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

export function href(tela: Rota['tela'], param?: string): string {
  return tela === 'inicio' ? '#/' : `#/${tela}${param ? '/' + encodeURIComponent(param) : ''}`
}
