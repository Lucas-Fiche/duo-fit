import { CircleCheck } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'

const SELECTED_STYLES: Record<RewardKind, { card: string; icon: string }> = {
  x1: { card: 'border-coral bg-primary-soft', icon: 'text-primary' },
  coop: { card: 'border-tertiary bg-tertiary-soft', icon: 'text-tertiary' },
}

type Props = {
  reward: RewardOption
  kind: RewardKind
  selected: boolean
  onSelect: () => void
}

/** Opção tátil de recompensa (emoji + texto). Marcada: coral no prêmio de quem vence, roxo no cooperativo. */
export function RewardCard({ reward, kind, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        'relative flex min-h-20 flex-col items-start gap-1.5 rounded-md border-2 border-b-4 p-3 text-left text-on-surface',
        'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.98]',
        selected ? SELECTED_STYLES[kind].card : 'border-stroke bg-surface-container-lowest',
      )}
    >
      {selected && (
        <CircleCheck className={cn('absolute top-2 right-2 size-5', SELECTED_STYLES[kind].icon)} aria-hidden />
      )}
      <span className="text-[28px] leading-none" aria-hidden>
        {reward.emoji}
      </span>
      <span className="font-display text-label-lg font-extrabold">{reward.title}</span>
    </button>
  )
}
