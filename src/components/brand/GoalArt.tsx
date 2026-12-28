import aguaUrl from '@/assets/goals/agua.webp'
import balancaUrl from '@/assets/goals/balanca.webp'
import { cn } from '@/lib/cn'

const ART = {
  water: { src: aguaUrl, width: 233, height: 336 },
  weight: { src: balancaUrl, width: 386, height: 336 },
}

type GoalArtProps = {
  goal: keyof typeof ART
  /** Tamanho (ex.: 'w-24'); a proporção da imagem é mantida. */
  className?: string
}

/** Ilustração 3D das metas pessoais (água e peso). Decorativa: o texto ao lado diz o mesmo. */
export function GoalArt({ goal, className }: GoalArtProps) {
  const { src, width, height } = ART[goal]
  return (
    <img
      src={src}
      alt=""
      aria-hidden
      width={width}
      height={height}
      decoding="async"
      draggable={false}
      className={cn('h-auto shrink-0 select-none', className)}
    />
  )
}
