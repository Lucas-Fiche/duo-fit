import { PartyPopper, Trophy, Users } from 'lucide-react'
import { Badge, Card, CardTitle, ProgressBar, Skeleton } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useCoopProgress } from '@/hooks/useChallengeData'

/** Card "Meta Cooperativa": soma dos dois + bônus de Treino Junto. */
export function CoopGoalCard() {
  const { challenge } = useChallenge()
  const { data: coop, isLoading } = useCoopProgress()
  const reward = challenge.rewards.find((item) => item.kind === 'coop')

  const total = coop?.totalPoints ?? 0
  const goal = coop?.goalPoints ?? challenge.coop_goal_pts
  const reached = total >= goal

  return (
    <Card aria-label="Meta Cooperativa" className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Trophy className="size-5 text-tertiary" aria-hidden />
          <CardTitle>Meta Cooperativa</CardTitle>
        </div>
        {isLoading ? (
          <Skeleton className="h-4 w-20" />
        ) : (
          <span className="tabular font-mono text-mono-md text-tertiary">
            {formatNumber(total)} / {formatNumber(goal)} pts
          </span>
        )}
      </header>

      <ProgressBar value={total} max={goal} tone="cooperative" label="Progresso da meta do casal" />

      {reached ? (
        <p className="flex items-center gap-2 text-body-md font-semibold text-tertiary">
          <PartyPopper className="size-4" aria-hidden />
          Meta batida! Prêmio liberado: {reward?.emoji} {reward?.title}
        </p>
      ) : (
        <p className="text-body-sm text-on-surface">
          Prêmio combinado:{' '}
          <strong>
            {reward?.emoji} {reward?.title}
          </strong>
        </p>
      )}

      <Badge tone="cooperative" className="self-start">
        <Users className="size-3.5" aria-hidden />
        {formatNumber(coop?.bonusPoints ?? 0)} pts de Bônus de Treino Junto
      </Badge>
    </Card>
  )
}
