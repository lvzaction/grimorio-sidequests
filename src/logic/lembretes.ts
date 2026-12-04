import { diasEntre } from './datas'
import { DIAS_QUEST_ABERTA, type EstadoDoDia } from './dia'

/** Dias sem backup até o lembrete aparecer, e por quanto tempo "agora não" o cala. */
export const DIAS_LEMBRETE_BACKUP = 30
export const DIAS_ADIAR_BACKUP = 7

/** Faixa curta que aparece ao abrir o app (sem notificação). `hora` é a hora local, 0 a 23. */
export function lembreteDoDia(estado: EstadoDoDia, hora: number, titulo?: string): string | null {
  if (estado.tipo === 'em-andamento') {
    const nome = titulo ? `“${titulo}”` : 'Sua quest'
    if (estado.dia >= DIAS_QUEST_ABERTA) return `Último dia de ${nome}. Se não der, tudo bem: amanhã ela descansa.`
    return `${nome} segue aberta: dia ${estado.dia} de ${DIAS_QUEST_ABERTA}.`
  }
  if (estado.tipo === 'nada' && hora >= 18) return 'A carta de hoje ainda está virada.'
  if (estado.tipo === 'hoje' && estado.sorteio.status === 'aceita' && hora >= 20) return 'A noite chegou e a quest de hoje segue aberta. Ainda dá, ou fica pra amanhã.'
  return null
}

export function precisaBackup(o: { ultimo?: string; adiado?: string; hoje: string; temRegistros: boolean }): boolean {
  if (!o.temRegistros) return false
  if (o.adiado && diasEntre(o.adiado, o.hoje) < DIAS_ADIAR_BACKUP) return false
  return !o.ultimo || diasEntre(o.ultimo, o.hoje) >= DIAS_LEMBRETE_BACKUP
}
