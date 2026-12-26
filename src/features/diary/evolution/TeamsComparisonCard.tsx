import { TeamsComparison } from '@/components/duel/TeamsComparison'
import { PageSection } from '@/components/layout/PageSection'
import { Card, ErrorMessage, Skeleton } from '@/components/ui'
import { useTeamScoreboard } from '@/hooks/useChallengeData'
import { getErrorMessage } from '@/lib/errors'
import { sumWorkoutDays } from '@/lib/standings'
import type { ChallengeTeam, WeeklyConsistency } from '@/types/domain'

type Props = {
  teams: ChallengeTeam[]
  rows: WeeklyConsistency[]
}

/** Duelo entre Casais: de onde vêm os pontos de cada casal, lado a lado. */
export function TeamsComparisonCard({ teams, rows }: Props) {
  const { data: scores, isLoading, error } = useTeamScoreboard()

  if (isLoading) return <Skeleton className="h-64 rounded-2xl" />
  if (error) return <ErrorMessage message={getErrorMessage(error)} />

  return (
    <PageSection title="Casais Frente a Frente">
      <Card>
        <TeamsComparison teams={teams} scores={scores ?? []} workoutDays={sumWorkoutDays(rows)} />
      </Card>
    </PageSection>
  )
}
