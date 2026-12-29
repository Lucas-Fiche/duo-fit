import type { AchievementDefinition } from '@/constants/achievements'
import { cn } from '@/lib/cn'

/** Tamanhos na tela (as imagens têm de 160 a 256px: nítidas em tela retina). */
const SIZES = {
  md: { px: 64, className: 'size-16' },
  lg: { px: 80, className: 'size-20' },
}

type AchievementMedalProps = {
  definition: AchievementDefinition
  unlocked: boolean
  size?: keyof typeof SIZES
  /** Entra com um "pulinho" (detalhe de uma desbloqueada, comemoração). */
  pop?: boolean
}

/**
 * A medalha 3D (WebP). Bloqueada: a mesma imagem com filtro cinza (classe
 * medal-locked no index.css). Tamanho fixo + aspect-ratio: nada "pula"
 * enquanto a imagem carrega. Decorativa: o nome aparece ao lado.
 */
export function AchievementMedal({ definition, unlocked, size = 'md', pop = false }: AchievementMedalProps) {
  const { px, className } = SIZES[size]
  return (
    <img
      src={definition.image}
      alt=""
      aria-hidden
      width={px}
      height={px}
      loading="eager"
      decoding="async"
      draggable={false}
      className={cn(
        'aspect-square shrink-0 select-none',
        className,
        !unlocked && 'medal-locked',
        unlocked && pop && 'medal-pop',
      )}
    />
  )
}
