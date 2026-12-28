import { TeamsComparison } from '@/components/duel/TeamsComparison'
import { PageSection } from '@/components/layout/PageSection'
import { Card, QueryError, Skeleton } from '@/components/ui'
import { useTeamScoreboard } from '@/hooks/useChallengeData'
import { sumWorkoutDays } from '@/lib/standings'
import type { ChallengeTeam, WeeklyConsistency } from '@/types/domain'

type Props = {
  teams: ChallengeTeam[]
  rows: WeeklyConsistency[]
}

/** Duelo entre Casais: de onde vêm os pontos de cada casal, lado a lado. */
export function TeamsComparisonCard({ teams, rows }: Props) {
  const scoreboard = useTeamScoreboard()

  if (!scoreboard.data) {
    return scoreboard.error ? <QueryError query={scoreboard} /> : <Skeleton className="h-64 rounded-2xl" />
  }

  return (
    <PageSection title="Casais Frente a Frente">
      <Card>
        <TeamsComparison teams={teams} scores={scoreboard.data} workoutDays={sumWorkoutDays(rows)} />
      </Card>
    </PageSection>
  )
}
