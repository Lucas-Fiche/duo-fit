import { Trophy } from 'lucide-react'
import { cardClasses } from '@/components/ui'
import { formatReward, rewardOf } from '@/constants/rewards'
import { useChallenge } from '@/contexts/ChallengeContext'

/** Card compacto "Prêmio do Duelo" (no lugar da Meta Cooperativa, que não existe entre casais). */
export function DuelPrizeCard() {
  const { challenge } = useChallenge()
  const reward = rewardOf(challenge.rewards, 'x1')
  if (!reward) return null

  return (
    <section
      aria-label="Prêmio do Duelo"
      className={cardClasses({ className: 'flex items-center gap-3 px-4 py-3' })}
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold-shade">
        <Trophy className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="text-body-sm text-on-surface-variant">Prêmio do Duelo</span>
        <span className="font-display text-title-md tracking-tight break-words text-on-surface">
          {formatReward(reward)}
        </span>
      </div>
    </section>
  )
}
