import { Heart } from 'lucide-react'
import { cn } from '@/lib/cn'
import { formatGain } from '@/lib/format'

type Props = {
  /** Pontos de bônus (não o número de treinos: cada treino junto pode valer de 0 a 10). */
  points: number
  isMyTeam: boolean
}

/** Barra do bônus de treino junto, no rosa do Treino em Casal do Feed: forte no meu casal, claro no adversário e cinza sem bônus. */
export function TogetherBonusBar({ points, isMyTeam }: Props) {
  const hasPoints = points > 0
  const tone = !hasPoints
    ? 'border-outline-variant bg-surface-container text-on-surface-variant'
    : isMyTeam
      ? 'border-pink-shade bg-pink-accent text-white'
      : 'border-pink-line bg-pink-tint text-pink'

  return (
    <p
      className={cn(
        'flex items-center justify-center gap-1 rounded-[10px] border-b-[3px] px-1 py-1.5 font-display text-[11px] leading-4 font-extrabold whitespace-nowrap min-[390px]:text-xs min-[390px]:leading-4',
        tone,
      )}
    >
      {/* Dois corações, um para cada pessoa; só o contorno enquanto não há bônus. */}
      <span aria-hidden className="flex shrink-0 gap-px">
        <Heart className={cn('size-3 -rotate-12', hasPoints && 'fill-current')} />
        <Heart className={cn('size-3 rotate-12', hasPoints && 'fill-current')} />
      </span>
      <span>{hasPoints ? formatGain(points) : '0 pts'} juntos</span>
    </p>
  )
}
