import { RewardArt } from '@/components/reward/RewardArt'
import { cardClasses } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { ChallengeReward } from '@/types/domain'

type PrizeCardProps = {
  reward: ChallengeReward
  /** Rótulo pequeno acima do título ("Vencedor" ou "Meta 300 pts"). */
  label: string
  description: string
  tone: 'coral' | 'cooperative'
  /** Prêmio único na linha: imagem à esquerda do texto, em vez de em cima. */
  wide?: boolean
}

const LABEL_COLOR = { coral: 'text-primary', cooperative: 'text-tertiary' }

/** Um prêmio em jogo: imagem do prêmio, rótulo colorido, título e regra. */
export function PrizeCard({ reward, label, description, tone, wide = false }: PrizeCardProps) {
  return (
    <article className={cardClasses({ tone, className: cn('flex gap-3 p-3.5', !wide && 'flex-col') })}>
      <RewardArt emoji={reward.emoji} className="size-24 self-center" />
      <div className={cn('flex min-w-0 flex-1 flex-col gap-1', wide && 'justify-center')}>
        <span className={cn('font-display text-label-sm font-extrabold tracking-wide uppercase', LABEL_COLOR[tone])}>
          {label}
        </span>
        <h3 className="font-display text-title-md tracking-tight break-words text-on-surface">{reward.title}</h3>
        <p className="text-body-sm text-on-surface-variant">{description}</p>
      </div>
    </article>
  )
}
