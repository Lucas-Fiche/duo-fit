import { Badge } from '@/components/ui'
import type { ChallengeReward } from '@/types/domain'

type PrizeCardProps = {
  reward: ChallengeReward
  /** Selo no canto ("Vencedor" ou "300 pts"). */
  badge: string
  description: string
  tone: 'coral' | 'cooperative'
}

/** Um prêmio em jogo: emoji grande, selo, título e quem paga/quando libera. */
export function PrizeCard({ reward, badge, description, tone }: PrizeCardProps) {
  return (
    <article className="flex flex-col gap-2 rounded-md bg-surface-container-low p-3">
      <div className="flex items-start justify-between gap-2">
        <span aria-hidden className="text-[32px] leading-none">
          {reward.emoji}
        </span>
        <Badge tone={tone}>{badge}</Badge>
      </div>
      <h3 className="text-title-md text-on-surface">{reward.title}</h3>
      <p className="text-body-sm text-on-surface-variant">{description}</p>
    </article>
  )
}
