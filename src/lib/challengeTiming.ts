import type { Challenge } from '@/types/domain'
import { daysBetween, todayIn } from './dates'

export type ChallengeTiming = {
  /** Hoje (YYYY-MM-DD) no fuso do desafio. */
  today: string
  hasStarted: boolean
  /** Dias até começar (0 se já começou). */
  daysUntilStart: number
  /** Dias restantes depois de hoje (0 = hoje é o último dia). */
  daysLeft: number
  /** "Dia 18 de 60" */
  dayNumber: number
}

/**
 * Calcula em que ponto do desafio estamos (usado na Home e no Check-in).
 * Nas telas, prefira o hook useChallengeTiming: ele passa um "hoje" que se
 * atualiza sozinho quando o dia vira com o app aberto.
 */
export function getChallengeTiming(
  challenge: Pick<Challenge, 'start_date' | 'end_date' | 'timezone'>,
  today = todayIn(challenge.timezone),
): ChallengeTiming {
  const daysUntilStart = Math.max(0, daysBetween(today, challenge.start_date))
  return {
    today,
    hasStarted: daysUntilStart === 0,
    daysUntilStart,
    daysLeft: Math.max(0, daysBetween(today, challenge.end_date)),
    dayNumber: Math.max(0, daysBetween(challenge.start_date, today) + 1),
  }
}

/** Texto da pílula de tempo abaixo do título da Home ("39 dias restantes"). */
export function getTimingLabel(timing: ChallengeTiming): string {
  if (!timing.hasStarted) return timing.daysUntilStart === 1 ? 'Começa amanhã' : `Começa em ${timing.daysUntilStart} dias`
  if (timing.daysLeft === 0) return 'Último dia!'
  return timing.daysLeft === 1 ? '1 dia restante' : `${timing.daysLeft} dias restantes`
}

/**
 * Semana atual do desafio (S1, S2…), igual à conta do banco na pesagem:
 * antes do início conta como S1.
 */
export function getCurrentWeek(
  challenge: Pick<Challenge, 'start_date' | 'timezone'>,
  today = todayIn(challenge.timezone),
): number {
  const elapsed = daysBetween(challenge.start_date, today)
  return Math.max(1, Math.floor(elapsed / 7) + 1)
}

/** Total de semanas do desafio (a última pode ser incompleta). */
export function getTotalWeeks(challenge: Pick<Challenge, 'start_date' | 'end_date'>): number {
  return Math.floor(daysBetween(challenge.start_date, challenge.end_date) / 7) + 1
}
