import { CircleCheck, Heart } from 'lucide-react'
import { Avatar } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { FeedItem, MemberWithProfile } from '@/types/domain'

/**
 * Check-in extra na mesma categoria no mesmo dia: vale 0 no X1 e os pontos
 * inteiros na meta. (=== 0 de propósito: check-ins de antes da migration
 * de categorias não trazem o campo.)
 */
function isCoopOnly(item: FeedItem): boolean {
  return item.kind === 'activity' && item.points > 0 && item.competitive_points === 0
}

type CheckInCardHeaderProps = { item: FeedItem; author: MemberWithProfile; isMine: boolean }

/** Topo dos cards de check-in: quem fez, quando e os pontos na cor da pessoa. */
export function CheckInCardHeader({ item, author, isMine }: CheckInCardHeaderProps) {
  const { challenge } = useChallenge()
  const name = firstName(author.profile.display_name)
  const styles = PARTNER_STYLES[author.color]

  return (
    <header className="flex items-center gap-3">
      <Avatar name={author.profile.display_name} src={author.profile.avatar_url} color={author.color} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-display text-title-md tracking-tight text-on-surface">
          {isMine ? `${name} (você)` : name}
        </span>
        <span className="inline-flex flex-wrap items-center gap-x-1.5 text-body-sm text-on-surface-variant">
          <time dateTime={item.created_at}>{formatRelativeDateTime(item.created_at, challenge.timezone)}</time>
          <span aria-hidden>·</span>
          {isCoopOnly(item) ? (
            // A categoria já tinha pontuado no X1 neste dia: soma só para a Meta do Casal.
            <span className="inline-flex items-center gap-1 font-medium text-tertiary">
              <Heart className="size-3.5" aria-hidden />
              Só Meta do Casal
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 font-medium text-success">
              <CircleCheck className="size-3.5" aria-hidden />
              Contabilizado
            </span>
          )}
        </span>
      </div>
      <p className={cn('flex flex-col items-end leading-none', styles.text)}>
        <span className="tabular font-display text-[26px] leading-[28px] font-extrabold">
          {`+${formatNumber(item.points)}`}
        </span>
        <span className="font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80">
          {item.points >= 2 ? 'pts' : 'pt'}
        </span>
      </p>
    </header>
  )
}
