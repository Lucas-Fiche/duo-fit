import { Shield, Undo2 } from 'lucide-react'
import { Badge } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatRelativeDateTime } from '@/lib/dates'
import type { FeedItem, MemberWithProfile } from '@/types/domain'

type DayOffCardProps = { item: FeedItem; author: MemberWithProfile; isMine: boolean }

/**
 * Card compacto da Carta de Imunidade (Day Off). Sem foto, sem esforço e
 * sem reações. Se a pessoa treinou depois no mesmo dia, a carta foi
 * estornada automaticamente e o card mostra isso.
 */
export function DayOffCard({ item, author, isMine }: DayOffCardProps) {
  const { challenge } = useChallenge()
  const name = isMine ? 'Você' : author.profile.display_name.split(' ')[0]
  const refunded = Boolean(item.refunded_at)

  return (
    <article className="flex gap-3 rounded-lg border border-tertiary/20 bg-tertiary-container/60 p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
        <Shield className="size-4" aria-hidden />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="text-label-lg text-on-surface">
          {name} ativou uma Carta de Imunidade •{'\u00a0'}Day{'\u00a0'}Off
        </p>
        <time dateTime={item.created_at} className="text-body-sm text-on-surface-variant">
          {formatRelativeDateTime(item.created_at, challenge.timezone)}
        </time>
        {refunded ? (
          <Badge tone="neutral" className="self-start">
            <Undo2 className="size-3" aria-hidden /> Estornada: treinou no mesmo dia
          </Badge>
        ) : (
          <Badge tone="cooperative" className="self-start">
            Streak protegido • 0 pts
          </Badge>
        )}
        {item.day_off_reason && <p className="text-body-sm text-on-surface-variant">Motivo: {item.day_off_reason}</p>}
      </div>
    </article>
  )
}
