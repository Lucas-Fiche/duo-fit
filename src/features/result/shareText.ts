import { formatNumber } from '@/constants/activities'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { formatDays, standingSides, type Standings } from '@/lib/standings'
import type { ChallengeResult } from '@/services/result.service'

/** Resumo em texto para mandar no WhatsApp/Instagram. */
export function buildShareText(result: ChallengeResult, standings: Standings): string {
  // Placar com o vencedor primeiro ("142 × 130").
  const points = standingSides(standings)
    .map((side) => formatNumber(side.points))
    .join(' × ')
  const { coop, stats } = result

  const lines = [`🏁 Desafio “${result.name}” encerrado no DuoFit!`]
  if (standings.kind === 'win') {
    const { winner, loser, decidedBy } = standings
    lines.push(`🏆 ${winner.name} venceu o desafio: ${points} pts`)
    if (decidedBy === 'tiebreak') {
      const { tiebreak } = CHALLENGE_MODES[standings.mode]
      lines.push(`(desempate: ${tiebreak}, ${formatDays(winner.tiebreakDays)} × ${formatDays(loser.tiebreakDays)})`)
    }
  } else {
    lines.push(`🤝 Empate no placar: ${points} pts`)
  }
  if (coop) {
    const reached = coop.totalPoints >= coop.goalPoints
    lines.push(
      `🎯 Meta do casal${reached ? ' batida' : ''}: ${formatNumber(coop.totalPoints)}/${formatNumber(coop.goalPoints)} pts`,
    )
  }
  lines.push(`💪 ${stats.togetherWorkouts} treinos juntos • ${stats.totalCheckIns} check-ins`)
  return lines.join('\n')
}
