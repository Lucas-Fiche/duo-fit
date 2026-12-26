import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { formatTime } from '@/lib/dates'

/**
 * Subtítulo de quem já treinou: "Treinou às 07:45". Com mais de um treino no
 * dia vira a forma curta com a contagem ("às 07:45 · 2 hoje"), para caber ao
 * lado do botão no celular. O horário é o do fuso do desafio, igual para os dois.
 */
export function trainedSubtitle(status: PersonDayStatus, timezone: string): string {
  if (!status.firstWorkout) return ''
  const time = formatTime(status.firstWorkout.created_at, timezone)
  return status.workoutCount > 1 ? `às ${time} · ${status.workoutCount} hoje` : `Treinou às ${time}`
}
