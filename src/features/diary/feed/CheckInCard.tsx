import { memo } from 'react'
import { ActivityIcon, Card } from '@/components/ui'
import { modalityIcon } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInCardHeader } from './CheckInCardHeader'
import { CoupleWorkoutBadge } from './CoupleWorkoutBadge'
import { CoupleHearts } from './CoupleHearts'
import { EffortDots } from './EffortDots'
import { FeedPhoto } from './FeedPhoto'
import { ReactionBar } from './ReactionBar'

type CheckInCardProps = {
  item: FeedItem
  author: MemberWithProfile
  isMine: boolean
  /** Primeiro card do Feed: a foto carrega com prioridade. */
  priority?: boolean
  /** Só nos meus check-ins com o desafio em andamento: mostra o menu "⋮". */
  onRemove?: (item: FeedItem) => void
}

/** Card do Treino em Casal: rosa claro, com a borda e a base tátil em rosa escuro. */
const COUPLE_CARD =
  'relative flex flex-col gap-3 rounded-3xl border-2 border-b-[5px] border-pink-accent border-b-pink-shade bg-linear-to-b from-pink-soft to-pink-tint p-4'

/**
 * Card de um check-in de atividade no Feed. Hierarquia: quem fez (avatar +
 * nome), os pontos em número grande na cor da pessoa, depois foto e detalhes.
 * Treino em casal ganha o card rosa, com dois corações na borda.
 */
export const CheckInCard = memo(function CheckInCard({
  item,
  author,
  isMine,
  priority = false,
  onRemove,
}: CheckInCardProps) {
  const name = firstName(author.profile.display_name)
  // Modalidade feita ("Funcional") e, se for de uma categoria, o nome dela embaixo.
  const activityName = item.modality_name ?? item.activity?.name ?? 'Atividade'
  const categoryName = item.activity?.category_key && item.activity.name !== activityName ? item.activity.name : null
  const icon = modalityIcon(item.activity?.category_key, activityName, item.activity?.icon ?? '')
  const together = item.trained_together

  const activityRow = (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <span className="inline-flex min-w-0 items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface">
        <ActivityIcon icon={icon} className={cn('size-4', together ? 'text-pink' : 'text-primary')} />
        {/* Nome e categoria quebram linha juntos (a categoria desce alinhada ao nome), sem cortar. */}
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
          <span className="min-w-0 break-words">{activityName}</span>
          {categoryName && (
            <span className="font-body text-body-sm font-normal text-on-surface-variant">· {categoryName}</span>
          )}
        </span>
      </span>
      {item.effort && <EffortDots effort={item.effort} together={together} />}
    </div>
  )

  const body = (
    <>
      <CheckInCardHeader
        item={item}
        author={author}
        isMine={isMine}
        onRemove={onRemove && (() => onRemove(item))}
      />

      {item.photoUrl && (
        // key: se o link da foto for renovado, o quadro volta ao estado "carregando".
        <FeedPhoto
          key={item.photoUrl}
          src={item.photoUrl}
          alt={`Foto do check-in de ${name}`}
          priority={priority}
          // mt-5: respiro para o selo, que sai do topo da foto, não encostar nos pontos.
          className={cn(together && 'mt-5')}
          badge={together && <CoupleWorkoutBadge className="size-[104px] sm:size-[116px]" />}
        />
      )}

      {/* Sem foto (atividade sem comprovação ou link expirado): o selo vai ao lado da modalidade. */}
      {together && !item.photoUrl ? (
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">{activityRow}</div>
          <CoupleWorkoutBadge className="size-[88px] shrink-0" />
        </div>
      ) : (
        activityRow
      )}

      {item.caption && <p className="text-body-md text-pretty text-on-surface">{item.caption}</p>}

      <div className={cn('border-t-2 pt-3 empty:hidden', together ? 'border-pink-line' : 'border-stroke')}>
        <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
      </div>
    </>
  )

  if (!together) return <Card className="flex flex-col gap-3">{body}</Card>

  return (
    <section className={COUPLE_CARD}>
      <CoupleHearts />
      {body}
    </section>
  )
})
