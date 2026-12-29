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
  /** Quantas vezes já ganhou: a partir de 2, mostra o selo "×2". */
  times?: number
  size?: keyof typeof SIZES
  /** Entra com um "pulinho" (detalhe de uma desbloqueada, comemoração). */
  pop?: boolean
}

/**
 * A medalha 3D (WebP). Bloqueada: a mesma imagem com filtro cinza (classe
 * medal-locked no index.css). Tamanho fixo + aspect-ratio: nada "pula"
 * enquanto a imagem carrega. Decorativa: o nome aparece ao lado.
 */
export function AchievementMedal({ definition, unlocked, times = 0, size = 'md', pop = false }: AchievementMedalProps) {
  const { px, className } = SIZES[size]
  const medal = (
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
  if (times < 2) return medal
  return (
    <span className="relative inline-flex shrink-0">
      {medal}
      {/* Mesmo selo roxo do contador no botão do Livro. */}
      <span
        aria-hidden
        className="absolute -right-2 -bottom-1 rounded-full border-2 border-surface-container-lowest bg-tertiary px-1.5 py-0.5 font-display text-[11px] leading-none font-black text-white tabular-nums"
      >
        ×{times}
      </span>
    </span>
  )
}
