import { Check, CircleCheck, Clock, Hand, Shield } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSendNudge } from '@/hooks/useCheckInMutations'
import { useTodayNudges } from '@/hooks/useChallengeData'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { formatTime } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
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
  const name = partner.profile.display_name.split(' ')[0]

  if (status.firstWorkout) {
    return (
      <TodayRow
        icon={<CircleCheck className="size-5 text-success" aria-hidden />}
        iconBg="bg-success-container"
        title={`${name} já treinou hoje`}
        subtitle={formatTime(status.firstWorkout.created_at, challenge.timezone)}
        action={
          <Link to="/diario?filtro=parceiro" className={rowSecondaryAction} aria-label={`Ver o treino de ${name} e reagir`}>
            Ver e reagir
          </Link>
        }
      />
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

  function renderNudgeAction() {
    if (alreadyNudged || sendNudge.isSuccess) {
      // Não é botão: só confirma, em texto, sem a base tátil.
      return (
        <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-success">
          <Check className="size-4" aria-hidden /> Cutucada enviada
        </span>
      )
    }
    if (!nudgesAllowed) return <span className="text-label-sm text-on-surface-variant">Cutucadas desativadas</span>
    return (
      <button
        type="button"
        className={rowPrimaryAction}
        disabled={sendNudge.isPending}
        onClick={() => sendNudge.mutate()}
        aria-label={`Cutucar ${name}`}
      >
        <Hand className="size-4" aria-hidden /> Cutucar
      </button>
    )
  }

  return (
    <TodayRow
      icon={<Clock className="size-5 text-on-surface-variant" aria-hidden />}
      title={`${name} ainda não treinou hoje`}
      subtitle={sendNudge.error ? getErrorMessage(sendNudge.error) : undefined}
      action={renderNudgeAction()}
    />
  )
}
