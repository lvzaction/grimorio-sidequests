/** Dias inteiros de `de` até `ate` (datas YYYY-MM-DD). Positivo quando `ate` vem depois. */
export function diasEntre(de: string, ate: string): number {
  const ms = Date.parse(ate + 'T00:00:00Z') - Date.parse(de + 'T00:00:00Z')
  return Math.round(ms / 86_400_000)
}

export function somarDias(data: string, n: number): string {
  const d = new Date(Date.parse(data + 'T00:00:00Z') + n * 86_400_000)
  return d.toISOString().slice(0, 10)
}
