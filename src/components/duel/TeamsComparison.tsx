import { ComparisonTable } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDays } from '@/lib/standings'
import type { ChallengeTeam, TeamScore } from '@/types/domain'

type Props = {
  teams: ChallengeTeam[]
  scores: TeamScore[]
  /** Dias com treino no desafio inteiro, por pessoa (userId → dias). */
  workoutDays: Record<string, number>
}

/** Os dois casais lado a lado: pontos, treinos e sintonia. Usado na Evolução e no Resultado. */
export function TeamsComparison({ teams, scores, workoutDays }: Props) {
  const scoreOf = (teamId: string) => scores.find((score) => score.teamId === teamId)
  const daysOf = (teamId: string) =>
    (teams.find((team) => team.id === teamId)?.members ?? []).reduce(
      (sum, member) => sum + (workoutDays[member.user_id] ?? 0),
      0,
    )

  return (
    <ComparisonTable
      columns={teams}
      rows={[
        { label: 'Pontos dos dois', valueOf: (id) => formatNumber(scoreOf(id)?.membersPoints ?? 0) },
        { label: 'Bônus de Treino em Casal', valueOf: (id) => `+${formatNumber(scoreOf(id)?.bonusPoints ?? 0)}` },
        { label: 'Dias treinados (soma)', valueOf: (id) => formatDays(daysOf(id)) },
        { label: 'Dias com os dois treinando', valueOf: (id) => formatDays(scoreOf(id)?.syncDays ?? 0) },
      ]}
    />
  )
}
