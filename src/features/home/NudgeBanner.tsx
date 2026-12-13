import { X } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useTodayNudges } from '@/hooks/useChallengeData'
import { useMarkNudgeSeen } from '@/hooks/useCheckInMutations'

/** Aviso no topo da Home quando o parceiro me cutucou hoje. */
export function NudgeBanner() {
  const { me, partner } = useChallenge()
  const { data: nudges } = useTodayNudges()
  const markSeen = useMarkNudgeSeen()

  const received = nudges?.find((nudge) => nudge.to_user === me.user_id && !nudge.seen_at)
  if (!received || !partner) return null

  return (
    <div role="status" className="flex items-center gap-3 rounded-lg bg-primary-soft p-3 text-on-primary-container">
      <span className="text-headline-md" aria-hidden>
        👉
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-title-md">{partner.profile.display_name.split(' ')[0]} te cutucou!</span>
        <Link to="/check-in" className="text-label-lg text-primary underline-offset-2 hover:underline">
          Bora treinar? Fazer check-in
        </Link>
      </div>
      <button
        type="button"
        aria-label="Dispensar aviso"
        onClick={() => markSeen.mutate(received.id)}
        className="inline-flex size-8 items-center justify-center rounded-full text-primary hover:bg-primary/10"
      >
        <X className="size-4" />
      </button>
    </div>
  )
}
