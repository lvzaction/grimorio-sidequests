import type { Registro } from '../types'
import { diasEntre, somarDias } from './datas'

function dias(registros: Registro[]): Set<string> {
  return new Set(registros.map((r) => r.data))
}

/**
 * Dias seguidos com pelo menos uma quest concluída. Se hoje ainda não tem quest,
 * a sequência de ontem continua valendo até o fim do dia.
 */
export function sequenciaAtual(hoje: string, registros: Registro[]): number {
  const feitos = dias(registros)
  let dia = feitos.has(hoje) ? hoje : somarDias(hoje, -1)
  let n = 0
  while (feitos.has(dia)) {
    n++
    dia = somarDias(dia, -1)
  }
  return n
}

export function melhorSequencia(registros: Registro[]): number {
  const ordenados = [...dias(registros)].sort()
  let melhor = 0
  let atual = 0
  ordenados.forEach((d, i) => {
    atual = i > 0 && diasEntre(ordenados[i - 1], d) === 1 ? atual + 1 : 1
    melhor = Math.max(melhor, atual)
  })
  return melhor
}

/** Os últimos 7 dias, do mais antigo até hoje: true se teve quest concluída. */
export function ultimosSeteDias(hoje: string, registros: Registro[]): boolean[] {
  const feitos = dias(registros)
  return Array.from({ length: 7 }, (_, i) => feitos.has(somarDias(hoje, i - 6)))
}

/** A sequência acabou de se quebrar: já houve quest antes, mas nem hoje nem ontem. */
export function sequenciaQuebrou(hoje: string, registros: Registro[]): boolean {
  return registros.length > 0 && sequenciaAtual(hoje, registros) === 0
}
