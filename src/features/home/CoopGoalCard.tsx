import { PartyPopper, Trophy } from 'lucide-react'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { Card, CardTitle, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCoopProgress, useScoreboard } from '@/hooks/useChallengeData'
import { getChallengeTiming } from '@/lib/challengeTiming'
import { getCoopPace } from '@/lib/coopPace'
import { CoopPaceBadge } from './CoopPaceBadge'

/** Card "Meta Cooperativa": soma dos dois + bônus de Treino Junto, rumo ao prêmio. */
export function CoopGoalCard() {
  const { challenge } = useChallenge()
  const { data: coop, isLoading } = useCoopProgress()
  const { data: scores } = useScoreboard()
  const reward = challenge.rewards.find((item) => item.kind === 'coop')

  const total = coop?.totalPoints ?? 0
  const goal = coop?.goalPoints ?? challenge.coop_goal_pts
  const reached = total >= goal
  const percent = goal > 0 ? Math.floor((total / goal) * 100) : 0
  const pace = getCoopPace({
    total,
    goal,
    startDate: challenge.start_date,
    endDate: challenge.end_date,
    today: getChallengeTiming(challenge).today,
  })

  return (
    <Card aria-label="Meta Cooperativa" className="flex flex-col gap-3">
      <header className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex items-center gap-2">
            <Trophy className="size-5 shrink-0 text-tertiary" aria-hidden />
            <CardTitle>Meta Cooperativa</CardTitle>
          </div>
          {isLoading ? (
            <Skeleton className="h-4 w-32" />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-body-sm text-on-surface-variant">{percent}% concluído</span>
              {pace && <CoopPaceBadge pace={pace} />}
            </div>
          )}
        </div>
        {isLoading ? (
          <Skeleton className="h-6 w-24" />
        ) : (
          <p className="tabular shrink-0 text-right font-display font-bold text-on-surface-variant">
            <span className="text-headline-md text-tertiary">{formatNumber(total)}</span>
            <span className="text-label-lg"> / {formatNumber(goal)} pts</span>
          </p>
        )}
      </header>

      {isLoading ? (
        <Skeleton className="h-14" />
      ) : (
        <CoopProgressBar
          segments={buildCoopSegments(challenge.members, scores, coop?.bonusPoints ?? 0)}
          goal={goal}
          reward={reward}
        />
      )}

      {reward &&
        (reached ? (
          <p className="flex items-center gap-2 rounded-md bg-tertiary-container px-3 py-2 text-body-sm font-semibold text-on-tertiary-container">
            <PartyPopper className="size-4 shrink-0" aria-hidden />
            Meta batida! Prêmio liberado: {reward.title}
          </p>
        ) : (
          <p className="text-body-sm text-on-surface-variant">
            Prêmio na chegada: <strong className="text-on-surface">{reward.title}</strong>
          </p>
        ))}
    </Card>
  )
}
