import { PageSection } from '@/components/layout/PageSection'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { PrizeCard } from './PrizeCard'

/** "Prêmios em jogo": o do X1 (vencedor) e o cooperativo (meta do casal). */
export function PrizesCard() {
  const { challenge } = useChallenge()
  const x1 = challenge.rewards.find((reward) => reward.kind === 'x1')
  const coop = challenge.rewards.find((reward) => reward.kind === 'coop')

  return (
    <PageSection title="Prêmios em jogo">
      <div className="grid grid-cols-2 gap-3">
        {x1 && (
          <PrizeCard
            reward={x1}
            label="Vencedor"
            tone="coral"
            description="Pago pelo 2º lugar. Empate nos pontos: vence o melhor streak."
          />
        )}
        {coop && (
          <PrizeCard
            reward={coop}
            label={`Meta ${formatNumber(challenge.coop_goal_pts)} pts`}
            tone="cooperative"
            description="Prêmio Conjunto ao bater a meta do casal."
          />
        )}
      </div>
    </PageSection>
  )
}
