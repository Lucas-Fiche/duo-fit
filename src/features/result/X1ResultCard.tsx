import { Trophy } from 'lucide-react'
import { Avatar, Card, CardTitle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDays, getX1Outcome } from '@/lib/challengeResult'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeResult } from '@/services/result.service'
import type { MemberWithProfile } from '@/types/domain'
import { X1PrizeBox } from './X1PrizeBox'

type X1ResultCardProps = { result: ChallengeResult; userId: string }

/** Quem venceu o X1, placar final e por quanto (ou empate). */
export function X1ResultCard({ result, userId }: X1ResultCardProps) {
  const outcome = getX1Outcome(result.scores)
  const memberOf = (id: string) => result.members.find((member) => member.user_id === id) as MemberWithProfile
  const scoreOf = (id: string) => result.scores.find((score) => score.userId === id)

  // Ordem do placar: vencedor primeiro; no empate, ordem de entrada.
  const ordered = outcome.kind === 'win' ? [outcome.winner.userId, outcome.loser.userId] : result.members.map((m) => m.user_id)

  return (
    <Card aria-label="Resultado do placar competitivo" className="flex flex-col items-center gap-4 text-center">
      <CardTitle className="self-start">Placar final</CardTitle>

      {outcome.kind === 'win' ? (
        <WinnerHeadline winner={memberOf(outcome.winner.userId)} isMe={outcome.winner.userId === userId} />
      ) : (
        <div className="flex flex-col items-center gap-2">
          <div className="flex -space-x-3">
            {result.members.map((member) => (
              <Avatar key={member.user_id} name={member.profile.display_name} src={member.profile.avatar_url} color={member.color} size="lg" />
            ))}
          </div>
          <p className="font-display text-headline-md text-on-surface">Empate!</p>
        </div>
      )}

      <div className="grid w-full grid-cols-2 gap-2">
        {ordered.map((id) => {
          const member = memberOf(id)
          return (
            <div key={id} className="flex flex-col items-center gap-0.5 rounded-md bg-surface-container-low px-3 py-2">
              <span className="truncate text-label-lg text-on-surface-variant">
                {id === userId ? 'Você' : firstName(member.profile.display_name)}
              </span>
              <span className={cn('font-display text-headline-md', PARTNER_STYLES[member.color].text)}>
                {formatNumber(scoreOf(id)?.points ?? 0)} pts
              </span>
            </div>
          )
        })}
      </div>

      <p className="text-body-sm text-balance text-on-surface-variant">
        {outcome.kind === 'tie'
          ? 'Mesmos pontos e mesmo melhor streak.'
          : outcome.decidedBy === 'points'
            ? `Vitória por ${formatNumber(outcome.winner.points - outcome.loser.points)} pts.`
            : `Empate nos pontos! O desempate foi pelo melhor streak: ${formatDays(outcome.winner.bestStreak)} contra ${formatDays(outcome.loser.bestStreak)}.`}
      </p>

      <X1PrizeBox result={result} outcome={outcome} userId={userId} />
    </Card>
  )
}

function WinnerHeadline({ winner, isMe }: { winner: MemberWithProfile; isMe: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <Avatar name={winner.profile.display_name} src={winner.profile.avatar_url} color={winner.color} size="xl" />
        <span className="absolute -right-1 -bottom-1 inline-flex size-9 items-center justify-center rounded-full bg-warning-container text-warning ring-2 ring-surface-container-lowest">
          <Trophy className="size-5" aria-hidden />
        </span>
      </div>
      <p className="font-display text-headline-md text-balance text-on-surface">
        {isMe ? 'Você venceu o desafio!' : `${firstName(winner.profile.display_name)} venceu o desafio!`}
      </p>
    </div>
  )
}
