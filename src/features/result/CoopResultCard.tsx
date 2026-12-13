import { PartyPopper } from 'lucide-react'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { Badge, Card, CardTitle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import type { ChallengeResult } from '@/services/result.service'

/** Meta cooperativa: batida ou quanto faltou, com o prêmio do casal. */
export function CoopResultCard({ result }: { result: ChallengeResult }) {
  const { coop } = result
  const reward = result.rewards.find((item) => item.kind === 'coop')
  const reached = coop.totalPoints >= coop.goalPoints
  const missing = coop.goalPoints - coop.totalPoints

  return (
    <Card aria-label="Meta do casal" className="flex flex-col gap-3">
      <header className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>Meta do casal</CardTitle>
          {reached ? (
            <Badge tone="cooperative" className="self-start">
              <PartyPopper className="size-3" aria-hidden /> Meta batida
            </Badge>
          ) : (
            <Badge className="self-start">Meta não batida</Badge>
          )}
        </div>
        <p className="tabular shrink-0 text-right font-display font-bold text-on-surface-variant">
          <span className="text-headline-md text-tertiary">{formatNumber(coop.totalPoints)}</span>
          <span className="text-label-lg"> / {formatNumber(coop.goalPoints)} pts</span>
        </p>
      </header>

      <CoopProgressBar
        segments={buildCoopSegments(result.members, result.scores, coop.bonusPoints)}
        goal={coop.goalPoints}
        reward={reward}
      />

      {reward && (
        <div className="flex flex-col rounded-md bg-tertiary-container/50 p-3">
          <span className="text-title-md text-on-surface">{reward.title}</span>
          <span className="text-body-sm text-on-surface-variant">
            {reached
              ? 'Vocês bateram a meta: esse prêmio é dos dois! 🎉'
              : `Faltaram ${formatNumber(missing)} pts. Fica de motivação para o próximo!`}
          </span>
        </div>
      )}
    </Card>
  )
}
