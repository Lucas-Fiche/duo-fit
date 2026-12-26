import { Trash2 } from 'lucide-react'
import type { FeedItem } from '@/types/domain'
import { ReactionBar } from './ReactionBar'

type FeedCardFooterProps = {
  item: FeedItem
  isMine: boolean
  /** Só vem nos meus check-ins com o desafio em andamento. */
  onRemove?: (item: FeedItem) => void
}

/** Rodapé do card: reações e, no meu check-in, o botão discreto "Remover". */
export function FeedCardFooter({ item, isMine, onRemove }: FeedCardFooterProps) {
  const reactions = <ReactionBar checkInId={item.id} reactions={item.reactions} isMine={isMine} />
  if (!onRemove) return reactions

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0 flex-1">{reactions}</div>
      <button
        type="button"
        onClick={() => onRemove(item)}
        className="-my-1 inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full px-3 font-display text-label-lg font-extrabold text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
      >
        <Trash2 className="size-4" aria-hidden />
        Remover
      </button>
    </div>
  )
}
