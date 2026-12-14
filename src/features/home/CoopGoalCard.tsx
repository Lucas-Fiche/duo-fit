import { PartyPopper } from 'lucide-react'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { Card, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCoopProgress, useScoreboard } from '@/hooks/useChallengeData'
import { getChallengeTiming } from '@/lib/challengeTiming'
import { getCoopPace } from '@/lib/coopPace'
import { CoopPaceBadge } from './CoopPaceBadge'
import { PageSection } from '@/components/layout/PageSection'

/** Seção "Meta Cooperativa": soma dos dois + bônus de Treino Junto, rumo ao prêmio. */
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
    <PageSection
      title="Meta Cooperativa"
      aside={isLoading ? null : <span className="tabular font-display font-extrabold text-tertiary">{percent}%</span>}
    >
      <Card className="flex flex-col gap-4">
        {isLoading ? (
          <>
            <Skeleton className="h-10 w-40" />
            <Skeleton className="h-14" />
          </>
        ) : (
          <>
            {/* Número grande primeiro (Apple Fitness); o ritmo logo abaixo. */}
            <div className="flex flex-col gap-1">
              <p className="tabular flex items-baseline gap-1.5 font-display font-extrabold">
                <span className="text-[36px] leading-none text-tertiary">{formatNumber(total)}</span>
                <span className="text-headline-md text-on-surface-variant">/ {formatNumber(goal)} pts</span>
              </p>
              {pace && <CoopPaceBadge pace={pace} />}
            </div>

            <CoopProgressBar
              segments={buildCoopSegments(challenge.members, scores, coop?.bonusPoints ?? 0)}
              goal={goal}
              reward={reward}
            />
          </>
        )}

        {reward &&
          (reached ? (
            <p className="flex items-center gap-2 rounded-md bg-tertiary-container px-3 py-2 font-display text-label-lg font-extrabold text-on-tertiary-container">
              <PartyPopper className="size-4 shrink-0" aria-hidden />
              Meta batida! Prêmio liberado: {reward.title}
            </p>
          ) : (
            <p className="border-t-2 border-stroke pt-3 text-body-md text-on-surface-variant">
              Prêmio na chegada: <strong className="font-display font-extrabold text-on-surface">{reward.title}</strong>
            </p>
          ))}
      </Card>
    </PageSection>
  )
}
