import { Trophy } from 'lucide-react'
import { formatReward, rewardOf } from '@/constants/rewards'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSeen } from '@/hooks/useSeen'
import { cn } from '@/lib/cn'

/**
 * Card compacto "Prêmio do Duelo" (no lugar da Meta Cooperativa, que não existe entre casais).
 * Mesma forma dos outros cards (borda de 2px, base de 4px), mas a borda é o fundo de fora
 * aparecendo: é nela que o reflexo dourado dá algumas voltas e some; depois fica só o halo
 * respirando de leve (.prize-shine / .prize-glow, em index.css).
 */
export function DuelPrizeCard() {
  const { challenge } = useChallenge()
  const [ref, seen] = useSeen<HTMLElement>()
  const reward = rewardOf(challenge.rewards, 'x1')
  if (!reward) return null

  return (
    <section ref={ref} aria-label="Prêmio do Duelo" className="prize-glow relative rounded-2xl">
      <div className={cn('prize-shine relative overflow-hidden rounded-2xl bg-gold/55 p-0.5 pb-1', seen && 'is-running')}>
        <div className="relative flex items-center gap-3 rounded-[14px] bg-linear-to-br from-gold-soft to-gold-tint px-4 py-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-container-lowest text-gold-shade">
            <Trophy className="size-5" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-body-sm text-on-surface-variant">Prêmio do Duelo</span>
            <span className="font-display text-title-md tracking-tight break-words text-on-surface">
              {formatReward(reward)}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
