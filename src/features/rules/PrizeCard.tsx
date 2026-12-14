import { cardClasses } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { ChallengeReward } from '@/types/domain'

type PrizeCardProps = {
  reward: ChallengeReward
  /** Rótulo pequeno acima do título ("Vencedor" ou "Meta 300 pts"). */
  label: string
  description: string
  tone: 'coral' | 'cooperative'
}

const LABEL_COLOR = { coral: 'text-primary', cooperative: 'text-tertiary' }

/** Um prêmio em jogo: emoji grande (recompensa), rótulo colorido, título e regra. */
export function PrizeCard({ reward, label, description, tone }: PrizeCardProps) {
  return (
    <article className={cardClasses({ tone, className: 'flex flex-col gap-2 p-3.5' })}>
      <span aria-hidden className="text-[36px] leading-none">
        {reward.emoji}
      </span>
      <span className={cn('font-display text-label-sm font-extrabold tracking-wide uppercase', LABEL_COLOR[tone])}>
        {label}
      </span>
      <h3 className="font-display text-title-md tracking-tight text-on-surface">{reward.title}</h3>
      <p className="text-body-sm text-on-surface-variant">{description}</p>
    </article>
  )
}
