import { CircleCheck, Users } from 'lucide-react'
import { ActivityIcon, Avatar, Card } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { formatRelativeDateTime } from '@/lib/dates'
import { firstName } from '@/lib/names'
import { PARTNER_STYLES } from '@/lib/partnerStyles'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { EffortDots } from './EffortDots'
import { FeedPhoto } from './FeedPhoto'
import { ReactionBar } from './ReactionBar'

type CheckInCardProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  /** Primeiro card do Feed: a foto carrega com prioridade. */
  priority?: boolean
}

/**
 * Card de um check-in de atividade no Feed. Hierarquia: quem fez (avatar +
 * nome), os pontos em número grande na cor da pessoa, depois foto e detalhes.
 */
export function CheckInCard({ item, author, isMine, priority = false }: CheckInCardProps) {
  const { challenge } = useChallenge()
  const name = firstName(author.profile.display_name)
  const styles = PARTNER_STYLES[author.color]

  return (
    <Card className="flex flex-col gap-3">
      <header className="flex items-center gap-3">
        <Avatar name={author.profile.display_name} src={author.profile.avatar_url} color={author.color} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-display text-title-md tracking-tight text-on-surface">
            {isMine ? `${name} (você)` : name}
          </span>
          <span className="inline-flex flex-wrap items-center gap-x-1.5 text-body-sm text-on-surface-variant">
            <time dateTime={item.created_at}>{formatRelativeDateTime(item.created_at, challenge.timezone)}</time>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1 font-medium text-success">
              <CircleCheck className="size-3.5" aria-hidden />
              Contabilizado
            </span>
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

      {item.photoUrl && (
        // key: se o link da foto for renovado, o quadro volta ao estado "carregando".
        <FeedPhoto key={item.photoUrl} src={item.photoUrl} alt={`Foto do check-in de ${name}`} priority={priority} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface">
          <ActivityIcon icon={item.activity?.icon ?? ''} className="size-4 text-primary" />
          {item.activity?.name ?? 'Atividade'}
        </span>
        {item.effort && <EffortDots effort={item.effort} />}
      </div>

      {item.trained_together && (
        <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-tertiary">
          <Users className="size-4" aria-hidden />
          Treino Junto (+bônus na meta)
        </span>
      )}

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className="border-t-2 border-stroke pt-3 empty:hidden">
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </Card>
  )
}
