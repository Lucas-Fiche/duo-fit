import { AuthorTeamBadge } from '@/components/duel/AuthorTeamBadge'
import { Avatar, AvatarPair } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { partnerOf } from '@/lib/challengeView'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInMenu } from './CheckInMenu'
import { CountedBadge, type CountedKind } from './CountedBadge'

/** Check-in extra na mesma categoria no mesmo dia: vale 0 no placar e os pontos inteiros na meta. */
function countedKind(item: FeedItem, isDuel: boolean): CountedKind {
  if (item.points === 0 || item.competitive_points > 0) return 'counted'
  return isDuel ? 'repeated' : 'coopOnly'
}

type CheckInCardHeaderProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  /** Só nos meus check-ins com o desafio em andamento: mostra o "⋮" com "Remover check-in". */
  onRemove?: () => void
}

/** Topo dos cards de check-in: quem fez, quando e os pontos na cor da pessoa. */
export function CheckInCardHeader({ item, author, isMine, onRemove }: CheckInCardHeaderProps) {
  const { challenge, duel } = useChallenge()
  // Entre casais só existe o placar; no casal, o número é o que o check-in soma na meta.
  const points = duel ? item.competitive_points : item.points
  const name = firstName(author.profile.display_name)
  const styles = PARTNER_STYLES[author.color]
  // Treino em Casal: as fotos dos dois, com a de quem fez o check-in por cima.
  const authorPartner = item.trained_together ? partnerOf(challenge, author) : null

  return (
    <header className="flex items-center gap-3">
      {authorPartner ? (
        <AvatarPair members={[author, authorPartner]} firstOnTop />
      ) : (
        <Avatar name={author.profile.display_name} src={author.profile.avatar_url} color={author.color} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-display text-title-md tracking-tight text-on-surface">
          {isMine ? `${name} (você)` : name}
        </span>
        <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 text-body-sm text-on-surface-variant">
          <time dateTime={item.created_at}>{formatRelativeDateTime(item.created_at, challenge.timezone)}</time>
          <CountedBadge kind={countedKind(item, duel !== null)} />
          <AuthorTeamBadge userId={author.user_id} />
        </span>
      </div>
      <p className={cn('flex flex-col items-end leading-none', styles.text)}>
        <span className="tabular font-display text-[26px] leading-[28px] font-extrabold">
          {`+${formatNumber(points)}`}
        </span>
        <span className="font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80">
          {points >= 2 ? 'pts' : 'pt'}
        </span>
      </p>
      {onRemove && <CheckInMenu onRemove={onRemove} />}
    </header>
  )
}
