import { Trophy } from 'lucide-react'
import { TeamBreakdown } from '@/components/duel/TeamBreakdown'
import { PageSection } from '@/components/layout/PageSection'
import { Avatar, AvatarPair, Card, cardClasses } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { cn } from '@/lib/cn'
import { formatDays, formatNumber, formatPoints } from '@/lib/format'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import { standingSides, type Side, type Standings } from '@/lib/standings'
import type { ChallengeResult } from '@/services/result.service'
import { WinnerPrizeBox } from './WinnerPrizeBox'

type Props = { result: ChallengeResult; standings: Standings; userId: string }

/**
 * Quem venceu, placar final e por quanto (ou empate). Mesma hierarquia do
 * placar da Home: um quadro por lado (pessoa ou casal) com o número grande.
 */
export function FinalScoreCard({ result, standings, userId }: Props) {
  const isTeams = standings.mode === 'teams'

  return (
    <PageSection title="Placar final" label={`Resultado do ${CHALLENGE_MODES[standings.mode].scoreboard}`}>
      <Card className="flex flex-col items-center gap-2 py-5 text-center">
        {standings.kind === 'win' ? (
          <WinnerHeadline winner={standings.winner} isTeams={isTeams} />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <AvatarPair members={result.members} size={isTeams ? 'md' : 'lg'} />
            <p className="font-display text-headline-lg font-black tracking-tight text-on-surface">Empate!</p>
          </div>
        )}
        <p className="text-body-sm text-balance text-on-surface-variant">{explain(standings)}</p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {standingSides(standings).map((side) => {
          const color = PARTNER_STYLES[side.color].text
          return (
            <div
              key={side.id}
              className={cardClasses({
                tone: side.color,
                className: 'flex min-w-0 flex-col items-center gap-1 px-3 py-4 text-center',
              })}
            >
              <span className="inline-flex max-w-full items-center gap-1 font-display text-title-md tracking-tight text-on-surface">
                <span className={isTeams ? 'line-clamp-2 min-w-0 break-words' : 'truncate'}>
                  {side.isMine && !isTeams ? 'Você' : side.name}
                </span>
                {standings.kind === 'win' && side === standings.winner && (
                  <Trophy className="size-4 shrink-0 text-warning" aria-label="Vencedor" />
                )}
              </span>
              <span className={cn('tabular font-display text-[40px] leading-[42px] font-extrabold', color)}>
                {formatNumber(side.points)}
              </span>
              <span className={cn('font-display text-label-lg font-extrabold tracking-wide uppercase opacity-80', color)}>
                pts
              </span>
              {isTeams && (
                <TeamBreakdown
                  color={side.color}
                  members={side.members}
                  scores={result.scores}
                  bonusPoints={
                    result.together_bonus_pts > 0
                      ? (result.teamScores.find((score) => score.teamId === side.id)?.bonusPoints ?? 0)
                      : null
                  }
                  userId={userId}
                  className="mt-auto bg-surface-container-lowest"
                />
              )}
            </div>
          )
        })}
      </div>

      <WinnerPrizeBox rewards={result.rewards} standings={standings} />
    </PageSection>
  )
}

/** Por quanto foi a vitória, ou por que deu empate. */
function explain(standings: Standings): string {
  const { tiebreak } = CHALLENGE_MODES[standings.mode]
  if (standings.kind === 'tie') return `Mesmos pontos e empate também no desempate (${tiebreak}).`
  const { winner, loser, decidedBy } = standings
  if (decidedBy === 'points') return `Vitória por ${formatPoints(winner.points - loser.points)}.`
  return `Empate nos pontos! No desempate (${tiebreak}), ${formatDays(winner.tiebreakDays)} contra ${formatDays(loser.tiebreakDays)}.`
}

function WinnerHeadline({ winner, isTeams }: { winner: Side; isTeams: boolean }) {
  const [first] = winner.members
  const title = isTeams
    ? `${winner.isMine ? 'Seu casal' : winner.name} venceu o duelo!`
    : `${winner.isMine ? 'Você' : winner.name} venceu o desafio!`

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        {isTeams ? (
          <AvatarPair members={winner.members} size="lg" />
        ) : (
          <Avatar name={first.profile.display_name} src={first.profile.avatar_url} color={winner.color} size="xl" />
        )}
        <span className="absolute -right-1 -bottom-1 inline-flex size-10 items-center justify-center rounded-full border-4 border-white bg-warning text-white">
          <Trophy className="size-4" aria-hidden />
        </span>
      </div>
      <p className="font-display text-headline-lg font-black tracking-tight text-balance text-on-surface">{title}</p>
    </div>
  )
}
