import { Check, CircleCheck, Clock, Shield } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSendNudge } from '@/hooks/useCheckInMutations'
import { useTodayNudges } from '@/hooks/useChallengeData'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { formatTime } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
import { rowActionClass, TodayRow } from './TodayRow'

/**
 * Situação do parceiro hoje:
 *  - já treinou → "Ver treino e reagir 👏"
 *  - de Day Off → só informa
 *  - não treinou → "Cutucar parceiro"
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
        title={`${name} já treinou hoje`}
        subtitle={formatTime(status.firstWorkout.created_at, challenge.timezone)}
        action={
          <Link to="/diario?filtro=parceiro" className={rowActionClass}>
            Ver treino e reagir 👏
          </Link>
        }
      />
    )
  }

  if (status.dayOff) {
    return (
      <TodayRow
        icon={<Shield className="size-5 text-tertiary" aria-hidden />}
        title={`${name} está de Day Off hoje`}
        subtitle="Carta de imunidade ativa"
      />
    )
  }

  const alreadyNudged = nudges?.some((nudge) => nudge.from_user === me.user_id) ?? false
  const nudgesAllowed = partner.profile.allow_nudges

  function renderNudgeAction() {
    if (alreadyNudged || sendNudge.isSuccess) {
      return (
        <span className={rowActionClass}>
          <Check className="size-3.5" aria-hidden /> Cutucada enviada
        </span>
      )
    }
    if (!nudgesAllowed) return <span className="text-label-sm text-on-surface-variant">Cutucadas desativadas</span>
    return (
      <button type="button" className={rowActionClass} disabled={sendNudge.isPending} onClick={() => sendNudge.mutate()}>
        Cutucar parceiro 👉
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
