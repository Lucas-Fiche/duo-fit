import { Check, Hand } from 'lucide-react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useSendNudge } from '@/hooks/useCheckInMutations'
import { useTodayNudges } from '@/hooks/useChallengeData'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import { PersonTodayRow } from './PersonTodayRow'
import { rowNeutralAction } from './todayRowActions'

/** Linha do parceiro no Status de Hoje: sem treino, dá para cutucar (1 vez por dia, se ele permitir). */
export function PartnerTodayRow({ status }: { status: PersonDayStatus }) {
  const { me, partner, duel } = useChallenge()
  const { data: nudges } = useTodayNudges()
  const sendNudge = useSendNudge()

  if (!partner) return null
  const name = firstName(partner.profile.display_name)

  const nudgeSent = sendNudge.isSuccess || (nudges?.some((nudge) => nudge.from_user === me.user_id) ?? false)

  function renderAction() {
    if (nudgeSent) {
      // aria-live: o leitor de tela anuncia a confirmação logo após o toque.
      // Texto neutro: vale para qualquer pessoa ("Cutucado" ficava no masculino).
      return (
        <span
          aria-live="polite"
          aria-label={`Você cutucou ${name}`}
          className="inline-flex h-9 items-center gap-1 font-display text-[13px] font-extrabold whitespace-nowrap text-success max-[374px]:w-16 max-[374px]:text-right max-[374px]:leading-4 max-[374px]:whitespace-normal"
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
    <PersonTodayRow
      member={partner}
      status={status}
      feedFilter={duel ? 'casal' : 'parceiro'}
      pendingSubtitle={sendNudge.error && <span className="text-error">{getErrorMessage(sendNudge.error)}</span>}
      pendingAction={renderAction()}
    />
  )
}
