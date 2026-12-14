import { Check, CircleCheck, Clock, Hand, Shield } from 'lucide-react'
import { Link } from 'react-router'
import { Mascot } from '@/components/brand/Mascot'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSendNudge } from '@/hooks/useCheckInMutations'
import { useTodayNudges } from '@/hooks/useChallengeData'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { formatTime } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import { TodayRow } from './TodayRow'
import { rowPrimaryAction, rowSecondaryAction } from './todayRowActions'

/**
 * Situação do parceiro hoje:
 *  - já treinou → "Ver e reagir" (abre o treino no Diário)
 *  - de Day Off → só informa
 *  - não treinou → "Cutucar"
 */
export function PartnerTodayRow({ status }: { status: PersonDayStatus }) {
  const { challenge, me, partner } = useChallenge()
  const { data: nudges } = useTodayNudges()
  const sendNudge = useSendNudge()

  if (!partner) return null
  const name = firstName(partner.profile.display_name)

  if (status.firstWorkout) {
    return (
      <TodayRow
        icon={<CircleCheck className="size-5 text-success" aria-hidden />}
        iconBg="bg-success-container"
        title={`${name} já treinou hoje`}
        subtitle={formatTime(status.firstWorkout.created_at, challenge.timezone)}
      >
        <div className="flex items-center gap-3">
          <Mascot pose="goal-reached" className="w-24" />
          <Link
            to="/diario?filtro=parceiro"
            className={cn(rowSecondaryAction, 'flex-1')}
            aria-label={`Ver o treino de ${name} e reagir`}
          >
            Ver treino e reagir 👏
          </Link>
        </div>
      </TodayRow>
    )
  }

  if (status.dayOff) {
    return (
      <TodayRow
        icon={<Shield className="size-5 text-tertiary" aria-hidden />}
        iconBg="bg-tertiary-container"
        title={`${name} está de Day Off hoje`}
        subtitle="Day Off ativo"
      />
    )
  }

  const alreadyNudged = nudges?.some((nudge) => nudge.from_user === me.user_id) ?? false
  const nudgesAllowed = partner.profile.allow_nudges

  const nudgeSent = alreadyNudged || sendNudge.isSuccess

  // Cutucadas desativadas pelo parceiro: só informa, sem mascote.
  if (!nudgesAllowed && !nudgeSent) {
    return (
      <TodayRow
        icon={<Clock className="size-5 text-on-surface-variant" aria-hidden />}
        title={`${name} ainda não treinou hoje`}
        action={<span className="text-label-sm text-on-surface-variant">Cutucadas desativadas</span>}
      />
    )
  }

  return (
    <TodayRow
      icon={<Clock className="size-5 text-on-surface-variant" aria-hidden />}
      title={`${name} ainda não treinou hoje`}
      subtitle={sendNudge.error ? getErrorMessage(sendNudge.error) : undefined}
    >
      <div className="flex items-center gap-3">
        {/* Pulinho só logo depois do toque (não ao reabrir a Home com a cutucada já enviada). */}
        <Mascot pose="nudge" className={cn('w-32', sendNudge.isSuccess && 'mascot-hop')} />
        <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
          {nudgeSent ? (
            // aria-live: o leitor de tela anuncia a confirmação logo após o toque.
            <p aria-live="polite" className="flex flex-col">
              <span className="inline-flex items-center gap-1 font-display text-title-md tracking-tight text-success">
                <Check className="size-4 shrink-0" aria-hidden /> Cutucada enviada! 📣
              </span>
              <span className="text-body-sm text-on-surface-variant">Agora é com {name}! 💪</span>
            </p>
          ) : (
            <>
              <p className="font-display text-title-md tracking-tight text-on-surface">
                Bora cutucar pra não quebrar o streak? 📣
              </p>
              <button
                type="button"
                className={rowPrimaryAction}
                disabled={sendNudge.isPending}
                onClick={() => sendNudge.mutate()}
                aria-label={`Cutucar ${name}`}
              >
                <Hand className="size-4" aria-hidden /> Cutucar
              </button>
            </>
          )}
        </div>
      </div>
    </TodayRow>
  )
}
