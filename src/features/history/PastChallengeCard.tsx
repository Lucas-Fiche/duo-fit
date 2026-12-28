import { ChevronRight, PartyPopper, Trophy } from 'lucide-react'
import { Link } from 'react-router'
import { RewardArt } from '@/components/reward/RewardArt'
import { AvatarPair, buttonClasses, Card, cardClasses } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { rewardOf } from '@/constants/rewards'
import { cn } from '@/lib/cn'
import { formatDateBR } from '@/lib/dates'
import { formatDays, formatNumber } from '@/lib/format'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { standingSides, type Standings } from '@/lib/standings'
import type { PastChallenge } from '@/services/history.service'

/** Resultado final de um desafio encerrado: placar, vencedor e meta do casal. */
export function PastChallengeCard({ challenge, standings }: { challenge: PastChallenge; standings: Standings }) {
  const { coop } = challenge
  const winnerReward = rewardOf(challenge.rewards, 'x1')
  const coopReward = rewardOf(challenge.rewards, 'coop')
  const coopReached = coop !== null && coop.totalPoints >= coop.goalPoints

  return (
    <Card className="flex flex-col gap-4">
      <header className="flex flex-col gap-0.5">
        <h2 className="font-display text-headline-md tracking-tight text-on-surface">{challenge.name}</h2>
        <span className="text-body-sm text-on-surface-variant">
          {`${CHALLENGE_MODES[challenge.mode].label} • ${formatDateBR(challenge.start_date)} a ${formatDateBR(challenge.end_date)} • ${formatDays(challenge.duration_days)}`}
        </span>
      </header>

      {/* Mini placar: um quadro por pessoa ou casal, na cor dele (como o placar da Home). */}
      <ul className="grid grid-cols-2 gap-2.5">
        {standingSides(standings).map((side) => {
          const isWinner = standings.kind === 'win' && side === standings.winner
          const color = PARTNER_STYLES[side.color].text
          return (
            <li
              key={side.id}
              className={cardClasses({ tone: side.color, className: 'flex min-w-0 flex-col items-center gap-1 px-2 py-3' })}
            >
              <AvatarPair members={side.members} />
              <span className="inline-flex max-w-full items-center gap-1 font-display text-label-lg font-extrabold text-on-surface">
                <span className="truncate">{side.name}</span>
                {isWinner && <Trophy className="size-4 shrink-0 text-warning" aria-label="Vencedor" />}
              </span>
              <span className={cn('tabular font-display text-[28px] leading-[30px] font-extrabold', color)}>
                {formatNumber(side.points)}
              </span>
              <span className={cn('font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80', color)}>
                pts
              </span>
            </li>
          )
        })}
      </ul>

      <div className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
        {winnerReward && (
          <div className="flex items-center gap-3">
            <RewardArt emoji={winnerReward.emoji} className="size-12" />
            <p className="min-w-0 flex-1">
              {standings.kind === 'tie'
                ? `Empate no placar: ${winnerReward.title} fica para a revanche.`
                : `${standings.winner.name} venceu o desafio${standings.decidedBy === 'tiebreak' ? ' no desempate' : ''} e ganhou ${winnerReward.title}.`}
            </p>
          </div>
        )}
        {coop && (
          <div className="flex items-center gap-3 border-t-2 border-stroke pt-2">
            {coopReward && <RewardArt emoji={coopReward.emoji} className="size-12" />}
            <p className="flex min-w-0 flex-1 flex-col gap-0.5">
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
                {`${formatNumber(coop.totalPoints)} / ${formatNumber(coop.goalPoints)} pts${coopReward ? ` • ${coopReward.title}` : ''}`}
              </span>
            </p>
          </div>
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
