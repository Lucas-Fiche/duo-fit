import { formatNumber } from '@/constants/activities'
import { daysBetween } from './dates'

export type CoopPace =
  | { kind: 'reached' }
  | { kind: 'on-track' }
  /** Pontos por dia que faltam, contando de hoje até o último dia. */
  | { kind: 'behind'; pointsPerDay: number }

type PaceInput = { total: number; goal: number; startDate: string; endDate: string; today: string }

/**
 * Ritmo da meta do casal: compara os pontos com o "esperado" para os dias
 * que JÁ terminaram (hoje ainda não conta, senão toda manhã apareceria
 * "atrasado"). Retorna null antes do início e depois do fim.
 */
export function getCoopPace({ total, goal, startDate, endDate, today }: PaceInput): CoopPace | null {
  if (total >= goal) return { kind: 'reached' }
  if (today < startDate || today > endDate) return null

  const duration = daysBetween(startDate, endDate) + 1
  const finishedDays = daysBetween(startDate, today)
  const expected = (goal * finishedDays) / duration
  if (total >= expected) return { kind: 'on-track' }

  const daysLeftIncludingToday = daysBetween(today, endDate) + 1
  return { kind: 'behind', pointsPerDay: Math.ceil((goal - total) / daysLeftIncludingToday) }
}

/**
 * Rótulo do ritmo quando o casal está atrás ("Ritmo: 5 pts/dia"). Sem til:
 * "~5" era lido como "-5". Para trocar o texto (ex.: "Meta:"), mude só aqui.
 */
export const PACE_LABEL = 'Ritmo:'

export function formatPacePoints(pointsPerDay: number) {
  return `${PACE_LABEL} ${formatNumber(pointsPerDay)} ${pointsPerDay === 1 ? 'pt' : 'pts'}/dia`
}
