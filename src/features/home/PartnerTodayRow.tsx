import { Check, Eye, Hand } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSendNudge } from '@/hooks/useCheckInMutations'
import { useTodayNudges } from '@/hooks/useChallengeData'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import { TodayRow } from './TodayRow'
import { rowNeutralAction } from './todayRowActions'
import { DAY_OFF_ICON, DONE_ICON, PENDING_ICON } from './todayRowIcons'
import { trainedSubtitle } from './todayRowStatus'

/**
 * Linha do parceiro no Status de Hoje (mesma estrutura da minha):
 *  - já treinou → "Ver treino" (abre os treinos dele no Diário)
 *  - de Day Off → só informa
 *  - não treinou → "Cutucar" (1 por dia, se ele permitir cutucadas)
 */
export function PartnerTodayRow({ status }: { status: PersonDayStatus }) {
  const { challenge, me, partner } = useChallenge()
  const { data: nudges } = useTodayNudges()
  const sendNudge = useSendNudge()

  if (!partner) return null
  const name = firstName(partner.profile.display_name)

  if (status.trainedToday) {
    return (
      <TodayRow
        {...DONE_ICON}
        title={name}
        subtitle={trainedSubtitle(status, challenge.timezone)}
        action={
          <Link to="/diario?filtro=parceiro" className={rowNeutralAction} aria-label={`Ver o treino de ${name}`}>
            <Eye className="size-4 max-[359px]:hidden" aria-hidden /> Ver treino
          </Link>
        }
      />
    )
  }

  if (status.dayOff) return <TodayRow {...DAY_OFF_ICON} title={name} subtitle="De Day Off hoje" />

  const nudgeSent = sendNudge.isSuccess || (nudges?.some((nudge) => nudge.from_user === me.user_id) ?? false)

  function renderAction() {
    if (nudgeSent) {
      // aria-live: o leitor de tela anuncia a confirmação logo após o toque.
      // Texto neutro: vale para qualquer pessoa ("Cutucado" ficava no masculino).
      return (
        <span
          aria-live="polite"
          aria-label={`Você cutucou ${name}`}
          className="inline-flex h-9 items-center gap-1 font-display text-[13px] font-extrabold whitespace-nowrap text-success"
        >
          <Check className="size-4 max-[359px]:hidden" strokeWidth={3} aria-hidden /> Cutucada enviada
        </span>
      )
    }
    if (!partner?.profile.allow_nudges) {
      return (
        <span className="block max-w-24 text-right text-label-sm text-on-surface-variant">Cutucadas desativadas</span>
      )
    }
    return (
      <button
        type="button"
        className={rowNeutralAction}
        disabled={sendNudge.isPending}
        onClick={() => sendNudge.mutate()}
        aria-label={`Cutucar ${name}`}
      >
        <Hand className="size-4 max-[359px]:hidden" aria-hidden /> Cutucar
      </button>
    )
  }

  return (
    <TodayRow
      {...PENDING_ICON}
      title={name}
      subtitle={
        sendNudge.error ? <span className="text-error">{getErrorMessage(sendNudge.error)}</span> : 'Ainda não treinou'
      }
      action={renderAction()}
    />
  )
}
