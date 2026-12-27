import { RewardArt } from '@/components/reward/RewardArt'
import { REWARD_ICONS } from '@/constants/rewards'
import { cn } from '@/lib/cn'

type Props = {
  /** Emoji (código) da imagem escolhida. */
  value: string
  onPick: (emoji: string) => void
}

/** Escolha da imagem da "Nova recompensa": as artes de prêmio do app. */
export function RewardIconPicker({ value, onPick }: Props) {
  return (
    <div
      role="group"
      aria-label="Imagem da recompensa"
      className="grid grid-cols-3 gap-2 rounded-md border-2 border-stroke bg-surface-container-low p-2"
    >
      {REWARD_ICONS.map(({ art, emoji, label }) => (
        <button
          key={art}
          type="button"
          aria-pressed={value === emoji}
          onClick={() => onPick(emoji)}
          className={cn(
            'flex flex-col items-center gap-1 rounded-md px-1 py-2 text-center font-display text-label-sm font-extrabold text-on-surface transition duration-[120ms] active:scale-95',
            value === emoji ? 'bg-surface-container-lowest ring-2 ring-coral' : 'hover:bg-surface-container',
          )}
        >
          <RewardArt emoji={emoji} className="size-14" />
          {label}
        </button>
      ))}
    </div>
  )
}
