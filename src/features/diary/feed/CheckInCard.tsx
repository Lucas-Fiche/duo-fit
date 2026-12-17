import { memo } from 'react'
import { Users } from 'lucide-react'
import { ActivityIcon, Card } from '@/components/ui'
import { modalityIcon } from '@/constants/activityCatalog'
import { firstName } from '@/lib/names'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInCardHeader } from './CheckInCardHeader'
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
export const CheckInCard = memo(function CheckInCard({ item, author, isMine, priority = false }: CheckInCardProps) {
  const name = firstName(author.profile.display_name)
  // Modalidade feita ("Funcional") e, se for de uma categoria, o nome dela embaixo.
  const activityName = item.modality_name ?? item.activity?.name ?? 'Atividade'
  const categoryName = item.activity?.category_key && item.activity.name !== activityName ? item.activity.name : null
  const icon = modalityIcon(item.activity?.category_key, activityName, item.activity?.icon ?? '')

  return (
    <Card className="flex flex-col gap-3">
      <CheckInCardHeader item={item} author={author} isMine={isMine} />

      {item.photoUrl && (
        // key: se o link da foto for renovado, o quadro volta ao estado "carregando".
        <FeedPhoto key={item.photoUrl} src={item.photoUrl} alt={`Foto do check-in de ${name}`} priority={priority} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface">
          <ActivityIcon icon={icon} className="size-4 text-primary" />
          {activityName}
          {categoryName && (
            <span className="font-body text-body-sm font-normal text-on-surface-variant">· {categoryName}</span>
          )}
        </span>
        {item.effort && <EffortDots effort={item.effort} />}
      </div>

      {item.trained_together && (
        <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-tertiary">
          <Users className="size-4" aria-hidden />
          Treinaram juntos · valeu para os dois
        </span>
      )}

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className="border-t-2 border-stroke pt-3 empty:hidden">
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </Card>
  )
})
