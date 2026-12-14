import { Hand, X } from 'lucide-react'
import { Link } from 'react-router'
import { buttonClasses, Spinner } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useTodayNudges } from '@/hooks/useChallengeData'
import { useMarkNudgeSeen } from '@/hooks/useCheckInMutations'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'

/** Aviso no topo da Home quando o parceiro me cutucou hoje. */
export function NudgeBanner() {
  const { me, partner } = useChallenge()
  const { data: nudges } = useTodayNudges()
  const markSeen = useMarkNudgeSeen()

  const received = nudges?.find((nudge) => nudge.to_user === me.user_id && !nudge.seen_at)
  if (!received || !partner) return null

  return (
    <div role="status" className="flex items-center gap-3 rounded-2xl border-2 border-b-4 border-coral-line bg-primary-soft p-3">
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-coral text-white">
        <Hand className="size-5" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <span className="font-display text-title-md tracking-tight text-on-primary-container">
          {firstName(partner.profile.display_name)} te cutucou! Bora treinar?
        </span>
        <Link to="/check-in" className={buttonClasses({ variant: 'primary', size: 'sm' })}>
          Fazer check-in
        </Link>
        {/* Antes a falha ao dispensar passava em silêncio: o aviso só não sumia. */}
        {markSeen.isError && (
          <span role="alert" className="text-body-sm text-error">
            {getErrorMessage(markSeen.error)}
          </span>
        )}
      </div>
      <button
        type="button"
        aria-label="Dispensar aviso"
        // Bloqueado enquanto salva: evita mandar o mesmo pedido duas vezes.
        disabled={markSeen.isPending}
        onClick={() => markSeen.mutate(received.id)}
        className="inline-flex size-8 shrink-0 items-center justify-center self-start rounded-full text-primary hover:bg-primary/10 disabled:opacity-60"
      >
        {markSeen.isPending ? <Spinner className="size-4" /> : <X className="size-4" aria-hidden />}
      </button>
    </div>
  )
}
