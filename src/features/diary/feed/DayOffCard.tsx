import { memo } from 'react'
import { Shield, Undo2 } from 'lucide-react'
import { Mascot } from '@/components/brand/Mascot'
import { AuthorTeamBadge } from '@/components/duel/AuthorTeamBadge'
import { Card } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import type { FeedItem, MemberWithProfile } from '@/types/domain'

type DayOffCardProps = { item: FeedItem; author: MemberWithProfile; isMine: boolean }

/**
 * Card compacto do Day Off, em roxo (cor do cooperativo). Sem foto, sem
 * esforço e sem reações. Se a pessoa treinou depois no mesmo dia, o Day Off
 * foi estornado automaticamente e o card mostra isso.
 */
export const DayOffCard = memo(function DayOffCard({ item, author, isMine }: DayOffCardProps) {
  const { challenge } = useChallenge()
  const name = isMine ? 'Você' : firstName(author.profile.display_name)
  const refunded = Boolean(item.refunded_at)

  return (
    <Card tone="cooperative" className="flex gap-3">
      {/* Estornado = a pessoa acabou treinando: a capivara de folga não faz sentido. */}
      {refunded ? (
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
          <Shield className="size-5" aria-hidden />
        </span>
      ) : (
        <Mascot pose="day-off" lazy className="w-16 self-center" />
      )}
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <div className="flex w-full items-baseline justify-between gap-2">
          <p className="font-display text-title-md tracking-tight text-on-surface">
            {name} tirou Day{' '}Off
          </p>
          <time dateTime={item.created_at} className="shrink-0 text-body-sm text-on-surface-variant">
            {formatRelativeDateTime(item.created_at, challenge.timezone)}
          </time>
        </div>
        {refunded ? (
          <span className="inline-flex items-center gap-1 font-display text-label-lg font-extrabold text-on-surface-variant">
            <Undo2 className="size-4" aria-hidden /> Estornado: treinou no mesmo dia
          </span>
        ) : (
          <span className="font-display text-label-lg font-extrabold text-tertiary">Streak protegido • 0 pts</span>
        )}
        {item.details?.day_off_reason && (
          <p className="text-body-sm text-on-surface-variant">Motivo: {item.details.day_off_reason}</p>
        )}
        <AuthorTeamBadge userId={author.user_id} />
      </div>
    </Card>
  )
})
