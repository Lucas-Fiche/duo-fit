import { CircleCheck, Users } from 'lucide-react'
import { ActivityIcon, Avatar, Badge, Card } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatRelativeDateTime } from '@/lib/dates'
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

/** Card de um check-in de atividade no Feed. */
export function CheckInCard({ item, author, isMine, priority = false }: CheckInCardProps) {
  const { challenge } = useChallenge()
  const name = author.profile.display_name.split(' ')[0]

  return (
    <Card className="flex flex-col gap-3">
      <header className="flex items-center gap-3">
        <Avatar name={author.profile.display_name} src={author.profile.avatar_url} color={author.color} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-title-md text-on-surface">{isMine ? `${name} (você)` : name}</span>
          <time dateTime={item.created_at} className="text-body-sm text-on-surface-variant">
            {formatRelativeDateTime(item.created_at, challenge.timezone)}
          </time>
        </div>
        <Badge tone="success">
          <CircleCheck className="size-3" aria-hidden /> Contabilizado
        </Badge>
      </header>

      {item.photoUrl && (
        // key: se o link da foto for renovado, o quadro volta ao estado "carregando".
        <FeedPhoto key={item.photoUrl} src={item.photoUrl} alt={`Foto do check-in de ${name}`} priority={priority} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-label-lg text-on-surface">
          <ActivityIcon icon={item.activity?.icon ?? ''} className="size-4 text-primary" />
          {item.activity?.name ?? 'Atividade'} • {formatPoints(item.points)}
        </span>
        {item.effort && <EffortDots effort={item.effort} />}
      </div>

      {item.trained_together && (
        <Badge tone="cooperative" className="self-start">
          <Users className="size-3" aria-hidden /> Treino Junto (+bônus)
        </Badge>
      )}

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className="border-t border-outline-variant pt-3 empty:hidden">
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </Card>
  )
}
