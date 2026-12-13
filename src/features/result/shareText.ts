import { formatNumber } from '@/constants/activities'
import { formatDays, getX1Outcome } from '@/lib/challengeResult'
import { firstName } from '@/lib/names'
import type { ChallengeResult } from '@/services/result.service'

/** Resumo em texto para mandar no WhatsApp/Instagram. */
export function buildShareText(result: ChallengeResult): string {
  const outcome = getX1Outcome(result.scores)
  const nameOf = (id: string) => firstName(result.members.find((m) => m.user_id === id)?.profile.display_name ?? '')
  // Placar com o vencedor primeiro ("142 × 130").
  const ordered = outcome.kind === 'win' ? [outcome.winner, outcome.loser] : result.scores
  const points = ordered.map((score) => formatNumber(score.points)).join(' × ')
  const { coop, stats } = result

  const lines = [`🏁 Desafio “${result.name}” encerrado no DuoFit!`]
  if (outcome.kind === 'win') {
    lines.push(`🏆 ${nameOf(outcome.winner.userId)} venceu o desafio: ${points} pts`)
    if (outcome.decidedBy === 'streak') {
      lines.push(`(desempate pelo melhor streak: ${formatDays(outcome.winner.bestStreak)} × ${formatDays(outcome.loser.bestStreak)})`)
    }
  } else {
    lines.push(`🤝 Empate no placar: ${points} pts`)
  }
  lines.push(
    coop.totalPoints >= coop.goalPoints
      ? `🎯 Meta do casal batida: ${formatNumber(coop.totalPoints)}/${formatNumber(coop.goalPoints)} pts`
      : `🎯 Meta do casal: ${formatNumber(coop.totalPoints)}/${formatNumber(coop.goalPoints)} pts`,
  )
  lines.push(`💪 ${stats.togetherWorkouts} treinos juntos • ${stats.totalCheckIns} check-ins`)
  return lines.join('\n')
}
