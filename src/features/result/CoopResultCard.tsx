import { PartyPopper } from 'lucide-react'
import { Badge, Card, CardTitle, ProgressBar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDays } from '@/lib/challengeResult'
import type { ChallengeResult } from '@/services/result.service'

/** Meta cooperativa: batida ou quanto faltou, com o prêmio do casal. */
export function CoopResultCard({ result }: { result: ChallengeResult }) {
  const { coop } = result
  const reward = result.rewards.find((item) => item.kind === 'coop')
  const reached = coop.totalPoints >= coop.goalPoints
  const missing = coop.goalPoints - coop.totalPoints

  return (
    <Card aria-label="Meta do casal" className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <CardTitle>Meta do casal</CardTitle>
        {reached ? (
          <Badge tone="cooperative">
            <PartyPopper className="size-3" aria-hidden /> Meta batida
          </Badge>
        ) : (
          <Badge>Meta não batida</Badge>
        )}
      </header>

      <div className="flex flex-col gap-1.5">
        <ProgressBar value={coop.totalPoints} max={coop.goalPoints} label="Pontos do casal em relação à meta" />
        <div className="flex justify-between text-label-sm text-on-surface-variant">
          <span>
            <span className="font-display text-title-md text-tertiary">{formatNumber(coop.totalPoints)}</span> /{' '}
            {formatNumber(coop.goalPoints)} pts
          </span>
          {coop.bonusPoints > 0 && (
            <span>
              +{formatNumber(coop.bonusPoints)} de Treino Junto ({formatDays(coop.togetherDays)})
            </span>
          )}
        </div>
      </div>

      {reward && (
        <div className="flex items-center gap-3 rounded-md bg-tertiary-container/50 p-3">
          <span aria-hidden className="text-[32px] leading-none">
            {reward.emoji}
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-title-md text-on-surface">{reward.title}</span>
            <span className="text-body-sm text-on-surface-variant">
              {reached
                ? 'Vocês bateram a meta: esse prêmio é dos dois! 🎉'
                : `Faltaram ${formatNumber(missing)} pts. Fica de motivação para o próximo!`}
            </span>
          </div>
        </div>
      )}
    </Card>
  )
}
