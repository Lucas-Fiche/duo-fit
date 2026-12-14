import { ChevronRight, PartyPopper, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { Avatar, buttonClasses, Card, cardClasses } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { getX1Outcome } from '@/lib/challengeResult'
import { cn } from '@/lib/cn'
import { formatDateBR } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { PastChallenge } from '@/services/history.service'

/** Resultado final de um desafio encerrado: placar X1, vencedor e meta do casal. */
export function PastChallengeCard({ challenge }: { challenge: PastChallenge }) {
  const x1Reward = challenge.rewards.find((reward) => reward.kind === 'x1')
  const coopReward = challenge.rewards.find((reward) => reward.kind === 'coop')
  const pointsOf = (userId: string) => challenge.scores.find((score) => score.userId === userId)?.points ?? 0

  // Mesma regra da tela de resultado: pontos e, no empate, melhor streak.
  const outcome = getX1Outcome(challenge.scores)
  const winnerId = outcome.kind === 'win' ? outcome.winner.userId : null
  const winnerName = firstName(
    challenge.members.find((member) => member.user_id === winnerId)?.profile.display_name ?? '',
  )
  const coopReached = challenge.coop.totalPoints >= challenge.coop.goalPoints

  return (
    <Card className="flex flex-col gap-4">
      <header className="flex flex-col gap-0.5">
        <h2 className="font-display text-headline-md tracking-tight text-on-surface">{challenge.name}</h2>
        <span className="text-body-sm text-on-surface-variant">
          {`${formatDateBR(challenge.start_date)} a ${formatDateBR(challenge.end_date)} • ${challenge.duration_days} dias`}
        </span>
      </header>

      {/* Mini placar: um quadro por pessoa, na cor dela (como o placar da Home). */}
      <ul className="grid grid-cols-2 gap-2.5">
        {challenge.members.map((member) => {
          const winner = member.user_id === winnerId
          return (
            <li
              key={member.user_id}
              className={cardClasses({ tone: member.color, className: 'flex flex-col items-center gap-1 px-2 py-3' })}
            >
              <Avatar
                name={member.profile.display_name}
                src={member.profile.avatar_url}
                color={member.color}
                size="sm"
              />
              <span className="inline-flex max-w-full items-center gap-1 font-display text-label-lg font-extrabold text-on-surface">
                <span className="truncate">{firstName(member.profile.display_name)}</span>
                {winner && <Trophy className="size-4 shrink-0 text-warning" aria-label="Vencedor" />}
              </span>
              <span
                className={cn(
                  'tabular font-display text-[28px] leading-[30px] font-extrabold',
                  PARTNER_STYLES[member.color].text,
                )}
              >
                {formatNumber(pointsOf(member.user_id))}
              </span>
              <span
                className={cn(
                  'font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80',
                  PARTNER_STYLES[member.color].text,
                )}
              >
                pts
              </span>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
        {x1Reward && (
          <p>
            {outcome.kind === 'tie'
              ? `Empate no placar: ${x1Reward.emoji} ${x1Reward.title} fica para a revanche.`
              : `${winnerName} venceu o desafio${outcome.decidedBy === 'streak' ? ' no desempate pelo streak' : ''} e ganhou ${x1Reward.emoji} ${x1Reward.title}.`}
          </p>
        )}
        {coopReward && (
          <p className="flex flex-col gap-0.5 border-t-2 border-stroke pt-2">
            {coopReached ? (
              <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-tertiary">
                <PartyPopper className="size-4" aria-hidden /> Meta do casal batida
              </span>
            ) : (
              <span className="font-display text-label-lg font-extrabold text-on-surface-variant">
                Meta do casal não batida
              </span>
            )}
            <span className="tabular">
              {`${formatNumber(challenge.coop.totalPoints)} / ${formatNumber(challenge.coop.goalPoints)} pts • ${coopReward.emoji} ${coopReward.title}`}
            </span>
          </p>
        )}
      </div>

      <Link
        to={`/resultado/${challenge.id}`}
        state={{ fromHistory: true }}
        className={buttonClasses({ variant: 'outline', size: 'md', fullWidth: true })}
      >
        Ver resultado completo
        <ChevronRight className="size-4" aria-hidden />
      </Link>
    </Card>
  )
}
