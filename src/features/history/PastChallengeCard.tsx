import { PartyPopper, Trophy } from 'lucide-react'
import { Avatar, Badge, Card, CardTitle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDateBR } from '@/lib/dates'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { cn } from '@/lib/cn'
import type { PastChallenge } from '@/services/history.service'

/** Resultado final de um desafio encerrado: placar X1, vencedor e meta do casal. */
export function PastChallengeCard({ challenge }: { challenge: PastChallenge }) {
  const x1Reward = challenge.rewards.find((reward) => reward.kind === 'x1')
  const coopReward = challenge.rewards.find((reward) => reward.kind === 'coop')
  const pointsOf = (userId: string) => challenge.scores.find((score) => score.userId === userId)?.points ?? 0

  const [first, second] = [...challenge.members].sort((a, b) => pointsOf(b.user_id) - pointsOf(a.user_id))
  const isTie = !second || pointsOf(first.user_id) === pointsOf(second.user_id)
  const coopReached = challenge.coop.totalPoints >= challenge.coop.goalPoints

  return (
    <Card className="flex flex-col gap-3">
      <header className="flex flex-col gap-1">
        <CardTitle>{challenge.name}</CardTitle>
        <span className="text-body-sm text-on-surface-variant">
          {formatDateBR(challenge.start_date)} a {formatDateBR(challenge.end_date)} • {challenge.duration_days} dias
        </span>
      </header>

      <ul className="flex flex-col gap-2">
        {challenge.members.map((member) => {
          const winner = !isTie && member.user_id === first.user_id
          return (
            <li key={member.user_id} className="flex items-center gap-3 rounded-md bg-surface-container-low px-3 py-2">
              <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="sm" />
              <span className="flex-1 truncate text-label-lg text-on-surface">
                {member.profile.display_name.split(' ')[0]}
              </span>
              {winner && <Trophy className="size-4 text-warning" aria-label="Vencedor" />}
              <span className={cn('tabular font-display text-title-md', PARTNER_STYLES[member.color].text)}>
                {formatNumber(pointsOf(member.user_id))} pts
              </span>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-1.5 text-body-sm text-on-surface-variant">
        {x1Reward && (
          <p>
            {isTie
              ? `Empate no X1: ${x1Reward.emoji} ${x1Reward.title} fica para a revanche.`
              : `${first.profile.display_name.split(' ')[0]} venceu o X1 e ganhou ${x1Reward.emoji} ${x1Reward.title}.`}
          </p>
        )}
        {coopReward && (
          <p className="flex flex-wrap items-center gap-2">
            {coopReached ? (
              <Badge tone="cooperative">
                <PartyPopper className="size-3" aria-hidden /> Meta batida
              </Badge>
            ) : (
              <Badge>Meta não batida</Badge>
            )}
            <span>
              {formatNumber(challenge.coop.totalPoints)} / {formatNumber(challenge.coop.goalPoints)} pts •{' '}
              {coopReward.emoji} {coopReward.title}
            </span>
          </p>
        )}
      </div>
    </Card>
  )
}
