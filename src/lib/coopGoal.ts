/**
 * Meta cooperativa sugerida no Setup.
 *
 *   dia ativo (por pessoa) = treino que vale mais pontos + todos os hábitos
 *                            (atividades que não contam como treino)
 *   potencial do casal     = dia ativo × 2 pessoas × dias do desafio
 *   meta                   = potencial × intensidade, arredondada
 *
 * O bônus de Treino Junto fica de fora: é uma "ajuda extra" para bater a meta.
 */

export type GoalIntensity = 'leve' | 'equilibrado' | 'intenso'

export const GOAL_INTENSITIES: { id: GoalIntensity; label: string; factor: number; subtitle: string }[] = [
  { id: 'leve', label: 'Leve', factor: 0.5, subtitle: 'Ritmo tranquilo • ~3 a 4 dias ativos/sem' },
  { id: 'equilibrado', label: 'Equilibrado', factor: 0.7, subtitle: 'Consistência forte • ~5 dias ativos/sem' },
  { id: 'intenso', label: 'Intenso', factor: 0.85, subtitle: 'Foco total • ~6 dias ativos/sem' },
]

export const DEFAULT_GOAL_INTENSITY: GoalIntensity = 'equilibrado'

/** Limite do banco: coop_goal_pts é numeric(6,1). */
export const MAX_COOP_GOAL = 99_999

type CatalogItem = { points: number; countsAsWorkout: boolean }

/** Pontos de um dia ativo típico de UMA pessoa. */
export function getActiveDayPoints(activities: CatalogItem[]): number {
  const workouts = activities.filter((activity) => activity.countsAsWorkout).map((activity) => activity.points)
  const habits = activities.filter((activity) => !activity.countsAsWorkout)
  const bestWorkout = workouts.length > 0 ? Math.max(...workouts) : 0
  return bestWorkout + habits.reduce((sum, activity) => sum + activity.points, 0)
}

/** Número "limpo": de 10 em 10 a partir de 100; abaixo disso, de 5 em 5 (mínimo 5). */
export function roundGoal(value: number): number {
  const step = value >= 100 ? 10 : 5
  return Math.min(MAX_COOP_GOAL, Math.max(5, Math.round(value / step) * step))
}

export function suggestCoopGoal(activities: CatalogItem[], durationDays: number, intensity: GoalIntensity): number {
  const factor = GOAL_INTENSITIES.find((item) => item.id === intensity)?.factor ?? 0.7
  return roundGoal(getActiveDayPoints(activities) * 2 * durationDays * factor)
}
