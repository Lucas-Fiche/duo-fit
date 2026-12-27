import type { Challenge } from '@/types/domain'
import { daysBetween, todayIn } from './dates'
import { plural } from './format'

export type ChallengeTiming = {
  /** Hoje (YYYY-MM-DD) no fuso do desafio. */
  today: string
  hasStarted: boolean
  /** Passou do último dia (que ainda conta inteiro). */
  hasEnded: boolean
  /** Dias até começar (0 se já começou). */
  daysUntilStart: number
  /** Dias restantes depois de hoje (0 = hoje é o último dia). */
  daysLeft: number
  /** "Dia 18 de 60" */
  dayNumber: number
}

/** O desafio já terminou? (Datas YYYY-MM-DD comparam certo como texto.) */
export function hasEnded(challenge: Pick<Challenge, 'end_date' | 'timezone'>, today = todayIn(challenge.timezone)): boolean {
  return today > challenge.end_date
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
    hasEnded: hasEnded(challenge, today),
    daysUntilStart,
    daysLeft: Math.max(0, daysBetween(today, challenge.end_date)),
    dayNumber: Math.max(0, daysBetween(challenge.start_date, today) + 1),
  }
}

/** Texto da pílula de tempo abaixo do título da Home ("39 dias restantes"). */
export function getTimingLabel(timing: ChallengeTiming): string {
  if (!timing.hasStarted) return timing.daysUntilStart === 1 ? 'Começa amanhã' : `Começa em ${timing.daysUntilStart} dias`
  if (timing.daysLeft === 0) return 'Último dia!'
  return plural(timing.daysLeft, 'dia restante', 'dias restantes')
}

/**
 * Semana atual do desafio (S1, S2…), igual à conta do banco na pesagem:
 * antes do início conta como S1 e, depois do fim, como a última.
 */
export function getCurrentWeek(challenge: Pick<Challenge, 'start_date' | 'end_date'>, today: string): number {
  const weekOf = (date: string) => Math.floor(daysBetween(challenge.start_date, date) / 7) + 1
  return Math.max(1, Math.min(weekOf(today), weekOf(challenge.end_date)))
}
