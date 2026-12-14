import { Trophy } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { Avatar, Card, cardClasses } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { formatDays, getX1Outcome } from '@/lib/challengeResult'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { ChallengeResult } from '@/services/result.service'
import type { MemberWithProfile } from '@/types/domain'
import { X1PrizeBox } from './X1PrizeBox'

type X1ResultCardProps = { result: ChallengeResult; userId: string }

/**
 * Quem venceu o X1, placar final e por quanto (ou empate). Mesma
 * hierarquia do placar da Home: um quadro por pessoa com o número grande.
 */
export function X1ResultCard({ result, userId }: X1ResultCardProps) {
  const outcome = getX1Outcome(result.scores)
  const memberOf = (id: string) => result.members.find((member) => member.user_id === id) as MemberWithProfile
  const scoreOf = (id: string) => result.scores.find((score) => score.userId === id)

  // Ordem do placar: vencedor primeiro; no empate, ordem de entrada.
  const ordered =
    outcome.kind === 'win' ? [outcome.winner.userId, outcome.loser.userId] : result.members.map((m) => m.user_id)
  const winnerId = outcome.kind === 'win' ? outcome.winner.userId : null

  return (
    <PageSection title="Placar final" label="Resultado do placar competitivo">
      <Card className="flex flex-col items-center gap-2 py-5 text-center">
        {outcome.kind === 'win' ? (
          <WinnerHeadline winner={memberOf(outcome.winner.userId)} isMe={outcome.winner.userId === userId} />
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="flex -space-x-3">
              {result.members.map((member) => (
                <Avatar
                  key={member.user_id}
                  name={member.profile.display_name}
                  src={member.profile.avatar_url}
                  color={member.color}
                  size="lg"
                />
              ))}
            </div>
            <p className="font-display text-headline-lg font-black tracking-tight text-on-surface">Empate!</p>
          </div>
        )}
        <p className="text-body-sm text-balance text-on-surface-variant">
          {outcome.kind === 'tie'
            ? 'Mesmos pontos e mesmo melhor streak.'
            : outcome.decidedBy === 'points'
              ? `Vitória por ${formatNumber(outcome.winner.points - outcome.loser.points)} pts.`
              : `Empate nos pontos! O desempate foi pelo melhor streak: ${formatDays(outcome.winner.bestStreak)} contra ${formatDays(outcome.loser.bestStreak)}.`}
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        {ordered.map((id) => {
          const member = memberOf(id)
          const styles = PARTNER_STYLES[member.color]
          return (
            <div
              key={id}
              className={cardClasses({ tone: member.color, className: 'flex flex-col items-center gap-1 px-3 py-4' })}
            >
              <span className="inline-flex max-w-full items-center gap-1 font-display text-title-md tracking-tight text-on-surface">
                <span className="truncate">{id === userId ? 'Você' : firstName(member.profile.display_name)}</span>
                {id === winnerId && <Trophy className="size-4 shrink-0 text-warning" aria-label="Vencedor" />}
              </span>
              <span className={cn('tabular font-display text-[40px] leading-[42px] font-extrabold', styles.text)}>
                {formatNumber(scoreOf(id)?.points ?? 0)}
              </span>
              <span
                className={cn(
                  'font-display text-label-lg font-extrabold tracking-wide uppercase opacity-80',
                  styles.text,
                )}
              >
                pts
              </span>
            </div>
          )
        })}
      </div>

      <X1PrizeBox result={result} outcome={outcome} userId={userId} />
    </PageSection>
  )
}

function WinnerHeadline({ winner, isMe }: { winner: MemberWithProfile; isMe: boolean }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <Avatar name={winner.profile.display_name} src={winner.profile.avatar_url} color={winner.color} size="xl" />
        <span className="absolute -right-1 -bottom-1 inline-flex size-10 items-center justify-center rounded-full border-4 border-white bg-warning text-white">
          <Trophy className="size-4" aria-hidden />
        </span>
      </div>
      <p className="font-display text-headline-lg font-black tracking-tight text-balance text-on-surface">
        {isMe ? 'Você venceu o desafio!' : `${firstName(winner.profile.display_name)} venceu o desafio!`}
      </p>
    </div>
  )
}
