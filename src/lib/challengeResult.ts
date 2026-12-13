import type { ScoreboardEntry } from '@/types/domain'

/**
 * Resultado final do X1:
 *   1º critério: mais pontos;
 *   2º critério (empate nos pontos): maior melhor streak do desafio;
 *   empate nos dois = empate de verdade (o prêmio fica para a revanche).
 */
export type X1Outcome =
  | { kind: 'win'; winner: ScoreboardEntry; loser: ScoreboardEntry; decidedBy: 'points' | 'streak' }
  | { kind: 'tie' }

export function getX1Outcome(scores: ScoreboardEntry[]): X1Outcome {
  const [a, b] = scores
  if (!a || !b) return { kind: 'tie' }

  if (a.points !== b.points) {
    const [winner, loser] = a.points > b.points ? [a, b] : [b, a]
    return { kind: 'win', winner, loser, decidedBy: 'points' }
  }
  if (a.bestStreak !== b.bestStreak) {
    const [winner, loser] = a.bestStreak > b.bestStreak ? [a, b] : [b, a]
    return { kind: 'win', winner, loser, decidedBy: 'streak' }
  }
  return { kind: 'tie' }
}

/** "1 dia" · "12 dias" */
export function formatDays(days: number): string {
  return `${days} ${days === 1 ? 'dia' : 'dias'}`
}
