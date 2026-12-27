import { RewardArt } from '@/components/reward/RewardArt'
import { cardClasses } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { rewardOf } from '@/constants/rewards'
import type { Standings } from '@/lib/standings'
import type { ChallengeReward } from '@/types/domain'

/** O prêmio de quem venceu, com o texto do ponto de vista de quem está vendo. */
export function WinnerPrizeBox({ rewards, standings }: { rewards: ChallengeReward[]; standings: Standings }) {
  const reward = rewardOf(rewards, 'x1')
  if (!reward) return null

  return (
    <div className={cardClasses({ tone: 'coral', className: 'flex w-full items-center gap-3 p-3.5 text-left' })}>
      <RewardArt emoji={reward.emoji} className="size-20" />
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-label-sm font-extrabold tracking-wide text-primary uppercase">
          {CHALLENGE_MODES[standings.mode].winnerPrize}
        </span>
        <span className="font-display text-title-md tracking-tight break-words text-on-surface">{reward.title}</span>
        <span className="text-body-sm text-on-surface-variant">{whoPays(standings)}</span>
      </div>
    </div>
  )
}

function whoPays(standings: Standings): string {
  if (standings.kind === 'tie') return 'Ninguém paga desta vez: o prêmio fica para a revanche.'
  const { mode, winner, loser } = standings
  const isTeams = mode === 'teams'
  if (winner.isMine) return `${isTeams ? 'Vocês ganharam' : 'Você ganhou'}! Quem paga é ${loser.name}.`
  return `${isTeams ? 'Vocês pagam' : 'Você paga'} para ${winner.name}. Promessa é dívida 😅`
}
