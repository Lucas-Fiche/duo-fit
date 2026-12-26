import { CalendarDays, Gift, Hourglass, Target, Trophy, UserRound, type LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { formatReward } from '@/constants/rewards'
import { formatDateBR } from '@/lib/dates'
import type { InvitePreview } from '@/services/invites.service'

/** Resumo do desafio antes de entrar: só metadados, nada pessoal de quem já está nele. */
export function InviteDetails({ invite }: { invite: InvitePreview }) {
  return (
    <Card>
      <dl className="flex flex-col divide-y-2 divide-stroke">
        <DetailRow icon={UserRound} label="Criado por" value={invite.creatorName} />
        <DetailRow icon={CalendarDays} label="Começa em" value={formatDateBR(invite.startDate)} />
        <DetailRow icon={Hourglass} label="Duração" value={`${invite.durationDays} dias de desafio`} />
        {invite.coopGoalPts !== null && (
          <DetailRow icon={Target} label="Meta cooperativa" value={`${formatNumber(invite.coopGoalPts)} pts`} />
        )}
        {invite.winnerReward && (
          <DetailRow
            icon={Trophy}
            label={CHALLENGE_MODES[invite.mode].winnerPrize}
            value={formatReward(invite.winnerReward)}
          />
        )}
        {invite.coopReward && (
          <DetailRow icon={Gift} label="Prêmio da meta" value={formatReward(invite.coopReward)} />
        )}
      </dl>
    </Card>
  )
}

/** Linha dos detalhes do convite: ícone turquesa, rótulo pequeno e valor. */
function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-secondary">
        <Icon className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-col">
        <dt className="font-display text-label-sm font-extrabold tracking-wide text-on-surface-variant uppercase">
          {label}
        </dt>
        <dd className="font-display text-title-md tracking-tight break-words text-on-surface">{value}</dd>
      </div>
    </div>
  )
}
