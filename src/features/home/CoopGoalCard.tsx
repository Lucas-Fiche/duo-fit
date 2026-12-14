import { CoopCelebration } from '@/components/coop/CoopCelebration'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { Card, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCoopProgress, useScoreboard } from '@/hooks/useChallengeData'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getCoopPace } from '@/lib/coopPace'
import { CoopPaceBadge } from './CoopPaceBadge'
import { PageSection } from '@/components/layout/PageSection'

/** A partir daqui (em %) aparece o selo "Quase lá!". */
const ALMOST_THERE_PERCENT = 80

/** Seção "Meta Cooperativa": soma dos dois + bônus de Treino Junto, rumo ao prêmio. */
export function CoopGoalCard() {
  const { challenge } = useChallenge()
  const { data: coop, isLoading } = useCoopProgress()
  const { data: scores } = useScoreboard()
  const { today } = useChallengeTiming()
  const reward = challenge.rewards.find((item) => item.kind === 'coop')

  const total = coop?.totalPoints ?? 0
  // A meta nunca é 0 (regra do banco): se a consulta vier vazia, usa a do desafio
  // em vez de "comemorar" com 0 pontos.
  const goal = coop?.goalPoints || challenge.coop_goal_pts
  const reached = goal > 0 && total >= goal
  const percent = goal > 0 ? Math.floor((total / goal) * 100) : 0
  // Reta final: um selo discreto de "quase lá" antes da comemoração dos 100%.
  const almostThere = !reached && percent >= ALMOST_THERE_PERCENT
  const pace = getCoopPace({
    total,
    goal,
    startDate: challenge.start_date,
    endDate: challenge.end_date,
    today,
  })

  return (
    <PageSection
      title="Meta Cooperativa"
      aside={
        isLoading ? null : (
          <span className="flex items-center gap-2">
            {almostThere && (
              <span className="rounded-full border-2 border-tertiary-line bg-tertiary-soft px-2 py-0.5 font-display text-label-sm font-extrabold text-tertiary">
                Quase lá! 🏆
              </span>
            )}
            <span className="tabular font-display font-extrabold text-tertiary">{percent}%</span>
          </span>
        )
      }
    >
      <Card className="flex flex-col gap-4">
        {!isLoading && reached && <CoopCelebration rewardTitle={reward?.title} lazy />}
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

        {/* Meta batida: o prêmio já aparece na comemoração do topo. */}
        {reward && !reached && (
          <p className="border-t-2 border-stroke pt-3 text-body-md text-on-surface-variant">
            Prêmio na chegada: <strong className="font-display font-extrabold text-on-surface">{reward.title}</strong>
          </p>
        )}
      </Card>
    </PageSection>
  )
}
