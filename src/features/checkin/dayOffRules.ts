import type { PersonDayStatus } from '@/hooks/useTodayStatus'

/**
 * Motivo para não poder usar o Day Off agora (null = pode usar).
 * Espelha as validações do trigger do banco para dar feedback antes do envio.
 */
export function getDayOffBlockedReason(status: PersonDayStatus, cardsLeft: number | undefined): string | null {
  if (cardsLeft === undefined) return 'Carregando saldo…'
  if (status.dayOff) return 'Day Off já ativado hoje'
  if (status.trainedToday) return 'Você já treinou hoje — guarde seu Day Off!'
  if (cardsLeft <= 0) return 'Você não tem mais Days Off'
  return null
}
