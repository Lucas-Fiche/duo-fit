import { cardClasses } from '@/components/ui'
import type { X1Outcome } from '@/lib/challengeResult'
import { firstName } from '@/lib/names'
import type { ChallengeResult } from '@/services/result.service'

type X1PrizeBoxProps = { result: ChallengeResult; outcome: X1Outcome; userId: string }

/** O prêmio do X1, com o texto do ponto de vista de quem está vendo. */
export function X1PrizeBox({ result, outcome, userId }: X1PrizeBoxProps) {
  const reward = result.rewards.find((item) => item.kind === 'x1')
  if (!reward) return null

  const nameOf = (id: string) => {
    const member = result.members.find((item) => item.user_id === id)
    return member ? firstName(member.profile.display_name) : 'seu parceiro'
  }

  let message: string
  if (outcome.kind === 'tie') message = 'Ninguém paga desta vez: o prêmio fica para a revanche.'
  else if (outcome.winner.userId === userId) message = `Você ganhou! Quem paga é ${nameOf(outcome.loser.userId)}.`
  else message = `Você paga para ${nameOf(outcome.winner.userId)}. Promessa é dívida 😅`

  return (
    <div className={cardClasses({ tone: 'coral', className: 'flex w-full items-center gap-3 p-3.5 text-left' })}>
      <span aria-hidden className="text-[36px] leading-none">
        {reward.emoji}
      </span>
      <div className="flex min-w-0 flex-col">
        <span className="font-display text-label-sm font-extrabold tracking-wide text-primary uppercase">
          Prêmio do Vencedor
        </span>
        <span className="font-display text-title-md tracking-tight text-on-surface">{reward.title}</span>
        <span className="text-body-sm text-on-surface-variant">{message}</span>
      </div>
    </div>
  )
}
