import { CalendarDays, Hourglass, Target, UserRound, type LucideIcon } from 'lucide-react'
import { RewardArt } from '@/components/reward/RewardArt'
import { Card } from '@/components/ui'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { formatDateBR } from '@/lib/dates'
import { formatDays, formatNumber } from '@/lib/format'
import type { InvitePreview } from '@/services/invites.service'

/** Resumo do desafio antes de entrar: só metadados, nada pessoal de quem já está nele. */
export function InviteDetails({ invite }: { invite: InvitePreview }) {
  return (
    <Card>
      <dl className="flex flex-col divide-y-2 divide-stroke">
        <DetailRow icon={UserRound} label="Criado por" value={invite.creatorName} />
        <DetailRow icon={CalendarDays} label="Começa em" value={formatDateBR(invite.startDate)} />
        <DetailRow icon={Hourglass} label="Duração" value={`${formatDays(invite.durationDays)} de desafio`} />
        {invite.coopGoalPts !== null && (
          <DetailRow icon={Target} label="Meta cooperativa" value={`${formatNumber(invite.coopGoalPts)} pts`} />
        )}
        {invite.winnerReward && (
          <DetailRow
            reward={invite.winnerReward}
            label={CHALLENGE_MODES[invite.mode].winnerPrize}
          />
        )}
        {invite.coopReward && (
          <DetailRow label="Prêmio da meta" reward={invite.coopReward} />
        )}
      </dl>
    </Card>
  )
}

type DetailRowProps = { label: string } & (
  | { icon: LucideIcon; value: string; reward?: never }
  | { reward: { emoji: string; title: string }; icon?: never; value?: never }
)

/** Linha dos detalhes do convite: ícone turquesa (ou a imagem do prêmio), rótulo pequeno e valor. */
function DetailRow({ label, icon: Icon, value, reward }: DetailRowProps) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      {reward ? (
        // Imagem maior que o ícone, mas sem empurrar o texto: fica alinhado às outras linhas.
        <RewardArt emoji={reward.emoji} className="-mx-1.5 -my-1 size-13" />
      ) : (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
          <Icon className="size-5" aria-hidden />
        </span>
      )}
      <div className="flex min-w-0 flex-col">
        <dt className="font-display text-label-sm font-extrabold tracking-wide text-on-surface-variant uppercase">
          {label}
        </dt>
        <dd className="font-display text-title-md tracking-tight break-words text-on-surface">
          {reward ? reward.title : value}
        </dd>
      </div>
    </div>
  )
}
