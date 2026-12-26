import { memo } from 'react'
import { ActivityIcon, Card } from '@/components/ui'
import { modalityIcon } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'
import { firstName } from '@/lib/names'
import type { FeedItem, MemberWithProfile } from '@/types/domain'
import { CheckInCardHeader } from './CheckInCardHeader'
import { CoupleWorkoutBadge } from './CoupleWorkoutBadge'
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

/**
 * Card do treino em casal: degradê coral → magenta → roxo, borda clara e base
 * roxa funda (o "chão" tátil). Fundo escuro o bastante para texto branco.
 */
const COUPLE_CARD =
  'relative flex flex-col gap-3 rounded-3xl border-2 border-b-[5px] border-white/25 border-b-[#431A8C] bg-linear-to-br from-[#CE4332] via-[#9C35A0] to-[#6528C7] p-4 shadow-[0_10px_24px_rgba(76,29,149,0.22)]'

/**
 * Card de um check-in de atividade no Feed. Hierarquia: quem fez (avatar +
 * nome), os pontos em número grande na cor da pessoa, depois foto e detalhes.
 * Treino em casal ganha o card colorido, com tudo em branco para manter o contraste.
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
      <span
        className={cn(
          'inline-flex min-w-0 items-center gap-1.5 font-display text-label-lg font-extrabold',
          together ? 'text-white' : 'text-on-surface',
        )}
      >
        {together ? (
          // Ícone num quadradinho branco: o traço fino não some no roxo.
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white text-violet-700 shadow-sm">
            <ActivityIcon icon={icon} className="size-4" />
          </span>
        ) : (
          <ActivityIcon icon={icon} className="size-4 text-primary" />
        )}
        {/* Nome e categoria quebram linha juntos (a categoria desce alinhada ao nome), sem cortar. */}
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5">
          <span className="min-w-0 break-words">{activityName}</span>
          {categoryName && (
            <span
              className={cn(
                'font-body text-body-sm',
                together ? 'font-medium text-white/85' : 'font-normal text-on-surface-variant',
              )}
            >
              · {categoryName}
            </span>
          )}
        </span>
      </span>
      {item.effort && <EffortDots effort={item.effort} onColor={together} />}
    </div>
  )

  const body = (
    <>
      <CheckInCardHeader
        item={item}
        author={author}
        isMine={isMine}
        together={together}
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

      {item.caption && (
        <p className={cn('text-body-md text-pretty', together ? 'text-white' : 'text-on-surface')}>{item.caption}</p>
      )}

      {together ? (
        // Reações num bloco branco na base: os botões e textos ficam no padrão normal, legíveis.
        <div className="rounded-2xl bg-white p-3 shadow-sm empty:hidden">
          <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
        </div>
      ) : (
        <div className="border-t-2 border-stroke pt-3 empty:hidden">
          <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
        </div>
      )}
    </>
  )

  if (!together) return <Card className="flex flex-col gap-3">{body}</Card>

  return (
    <section className={COUPLE_CARD}>
      {/* Brilhos discretos nos cantos, só na folga da borda (nunca atrás de texto ou dos pontos). */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-1 right-3 text-[10px] text-amber-200/45 select-none"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute right-8 top-0.5 text-[7px] text-amber-200/45 select-none"
      >
        ✦
      </span>
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-0.5 left-3 text-[10px] text-amber-200/45 select-none"
      >
        ✦
      </span>
      {body}
    </section>
  )
})
