import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'

const SELECTED_STYLES: Record<RewardKind, { card: string; icon: string }> = {
  x1: { card: 'border-primary bg-primary-soft', icon: 'text-primary' },
  coop: { card: 'border-tertiary bg-tertiary-container text-on-tertiary-container', icon: 'text-tertiary' },
}

type Props = {
  reward: RewardOption
  kind: RewardKind
  selected: boolean
  onSelect: () => void
}

/** Card clicável de recompensa (emoji + texto). Coral no X1, roxo no Cooperativo. */
export function RewardCard({ reward, kind, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'relative flex min-h-20 flex-col items-start gap-1 rounded-md border-2 p-3 text-left transition duration-[120ms]',
        selected ? SELECTED_STYLES[kind].card : 'border-transparent bg-surface-container-low hover:bg-surface-container',
      )}
    >
      {selected && <CircleCheck className={cn('absolute top-2 right-2 size-5', SELECTED_STYLES[kind].icon)} aria-hidden />}
      <span className="text-headline-md leading-none" aria-hidden>
        {reward.emoji}
      </span>
      <span className="text-label-lg">{reward.title}</span>
    </button>
  )
}
