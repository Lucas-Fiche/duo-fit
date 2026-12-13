import type { PersonDayStatus } from '@/hooks/useTodayStatus'

/**
 * Motivo para não poder usar a carta agora (null = pode usar).
 * Espelha as validações do trigger do banco para dar feedback antes do envio.
 */
export function getDayOffBlockedReason(status: PersonDayStatus, cardsLeft: number | undefined): string | null {
  if (cardsLeft === undefined) return 'Carregando saldo…'
  if (status.dayOff) return 'Day Off já ativado hoje'
  if (status.trainedToday) return 'Você já treinou hoje — guarde sua carta!'
  if (cardsLeft <= 0) return 'Você não tem mais cartas'
  return null
}
