/**
 * Limites dos pontos de uma atividade do catálogo (iguais ao CHECK
 * activities_points_range do banco). O mínimo é 0,5 e não 1 porque o
 * catálogo padrão já traz hábitos de meio ponto (ex.: Meta de Água).
 */
export const MIN_ACTIVITY_POINTS = 0.5
export const MAX_ACTIVITY_POINTS = 100

/** Mensagem explicando o problema com o valor digitado, ou null se estiver ok. */
export function getActivityPointsError(points: number): string | null {
  if (!Number.isFinite(points) || points <= 0) return 'A atividade precisa valer pelo menos 0,5 ponto.'
  if (points > MAX_ACTIVITY_POINTS) return `Cada atividade pode valer no máximo ${MAX_ACTIVITY_POINTS} pontos.`
  if (points * 2 !== Math.trunc(points * 2)) return 'Use valores de 0,5 em 0,5 (ex.: 1; 1,5; 2).'
  return null
}
