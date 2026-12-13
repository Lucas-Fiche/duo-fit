import { ChevronRight, PartyPopper, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, Badge, Card, CardTitle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { getX1Outcome } from '@/lib/challengeResult'
import { formatDateBR } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { cn } from '@/lib/cn'
import type { PastChallenge } from '@/services/history.service'

/** Resultado final de um desafio encerrado: placar X1, vencedor e meta do casal. */
export function PastChallengeCard({ challenge }: { challenge: PastChallenge }) {
  const x1Reward = challenge.rewards.find((reward) => reward.kind === 'x1')
  const coopReward = challenge.rewards.find((reward) => reward.kind === 'coop')
  const pointsOf = (userId: string) => challenge.scores.find((score) => score.userId === userId)?.points ?? 0

  // Mesma regra da tela de resultado: pontos e, no empate, melhor streak.
  const outcome = getX1Outcome(challenge.scores)
  const winnerId = outcome.kind === 'win' ? outcome.winner.userId : null
  const winnerName = firstName(challenge.members.find((member) => member.user_id === winnerId)?.profile.display_name ?? '')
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
          const winner = member.user_id === winnerId
          return (
            <li key={member.user_id} className="flex items-center gap-3 rounded-md bg-surface-container-low px-3 py-2">
              <Avatar name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="sm" />
              <span className="flex-1 truncate text-label-lg text-on-surface">
                {firstName(member.profile.display_name)}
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
            {outcome.kind === 'tie'
              ? `Empate no placar: ${x1Reward.emoji} ${x1Reward.title} fica para a revanche.`
              : `${winnerName} venceu o desafio${outcome.decidedBy === 'streak' ? ' no desempate pelo streak' : ''} e ganhou ${x1Reward.emoji} ${x1Reward.title}.`}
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

      <Link
        to={`/resultado/${challenge.id}`}
        state={{ fromHistory: true }}
        className="inline-flex items-center gap-0.5 self-end text-label-lg text-primary hover:underline"
      >
        Ver resultado completo
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </Card>
  )
}
