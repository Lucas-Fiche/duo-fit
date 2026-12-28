import { PartyPopper } from 'lucide-react'
import { CoopCelebration } from '@/components/coop/CoopCelebration'
import { CoopProgressBar } from '@/components/coop/CoopProgressBar'
import { buildCoopSegments } from '@/components/coop/buildCoopSegments'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { rewardOf } from '@/constants/rewards'
import { formatNumber, formatPoints } from '@/lib/format'
import type { ChallengeResult } from '@/services/result.service'
import type { CoopProgress } from '@/types/domain'

/** Meta cooperativa: batida ou quanto faltou, com o prêmio do casal. */
export function CoopResultCard({ result, coop }: { result: ChallengeResult; coop: CoopProgress }) {
  const reward = rewardOf(result.rewards, 'coop')
  const reached = coop.totalPoints >= coop.goalPoints
  const missing = coop.goalPoints - coop.totalPoints

  return (
    <PageSection
      title="Meta do casal"
      aside={
        reached ? (
          <span className="inline-flex items-center gap-1 font-display font-extrabold text-tertiary">
            <PartyPopper className="size-4" aria-hidden /> Meta batida
          </span>
        ) : (
          <span className="font-display font-extrabold">Meta não batida</span>
        )
      }
    >
      <Card className="flex flex-col gap-4">
        {reached && <CoopCelebration reward={reward} lazy />}
        {/* Número grande primeiro, como na Home. */}
        <p className="tabular flex items-baseline gap-1.5 font-display font-extrabold">
          <span className="text-[36px] leading-none text-tertiary">{formatNumber(coop.totalPoints)}</span>
          <span className="text-headline-md text-on-surface-variant">/ {formatNumber(coop.goalPoints)} pts</span>
        </p>

        <CoopProgressBar
          segments={buildCoopSegments(result.members, result.scores, coop.bonusPoints)}
          goal={coop.goalPoints}
          reward={reward}
        />

        {/* Meta batida: o prêmio já aparece na comemoração do topo. */}
        {reward && !reached && (
          <div className="flex flex-col gap-0.5 border-t-2 border-stroke pt-3">
            <span className="font-display text-title-md tracking-tight text-on-surface">{reward.title}</span>
            <span className="text-body-sm text-on-surface-variant">
              {`${missing < 2 ? 'Faltou' : 'Faltaram'} ${formatPoints(missing)}. Fica de motivação para o próximo!`}
            </span>
          </div>
        )}
      </Card>
    </PageSection>
  )
}
