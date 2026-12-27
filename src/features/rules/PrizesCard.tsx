import { PageSection } from '@/components/layout/PageSection'
import { formatNumber } from '@/constants/activities'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { rewardOf } from '@/constants/rewards'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { PrizeCard } from './PrizeCard'

/** "Prêmios em jogo": o de quem vence e, no Duelo no Casal, o cooperativo (meta do casal). */
export function PrizesCard() {
  const { challenge } = useChallenge()
  const { winnerPrize, tiebreak } = CHALLENGE_MODES[challenge.mode]
  const winner = rewardOf(challenge.rewards, 'x1')
  const coop = rewardOf(challenge.rewards, 'coop')
  const hasCoop = coop && challenge.coop_goal_pts !== null

  return (
    <PageSection title={hasCoop ? 'Prêmios em jogo' : 'Prêmio em jogo'}>
      <div className={cn('grid gap-3', hasCoop && 'grid-cols-2')}>
        {winner && (
          <PrizeCard
            reward={winner}
            label={hasCoop ? 'Vencedor' : winnerPrize}
            tone="coral"
            wide={!hasCoop}
            description={`Pago pelo 2º lugar. Desempate: ${tiebreak}.`}
          />
        )}
        {hasCoop && (
          <PrizeCard
            reward={coop}
            label={`Meta ${formatNumber(challenge.coop_goal_pts ?? 0)} pts`}
            tone="cooperative"
            description="Prêmio Conjunto ao bater a meta do casal."
          />
        )}
      </div>
    </PageSection>
  )
}
