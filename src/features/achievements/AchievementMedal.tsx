import { Star } from 'lucide-react'
import type { AchievementDefinition } from '@/constants/achievements'
import { cn } from '@/lib/cn'
import { MEDAL_TONES } from './medalStyles'

const SIZES = {
  md: { disc: 'size-16', icon: 'size-7', star: 'size-6', starIcon: 'size-3.5' },
  lg: { disc: 'size-24', icon: 'size-11', star: 'size-8', starIcon: 'size-4.5' },
}

type AchievementMedalProps = {
  definition: AchievementDefinition
  unlocked: boolean
  size?: keyof typeof SIZES
}

/**
 * A medalha em si (feita em CSS + ícone, sem imagem). Bloqueada: cinza,
 * apagada e com aro tracejado. Desbloqueada: cor viva, relevo e estrela.
 * O ícone é componente de módulo (ACHIEVEMENTS), não criado na renderização.
 */
export function AchievementMedal({ definition, unlocked, size = 'md' }: AchievementMedalProps) {
  const sizes = SIZES[size]
  const Icon = definition.icon
  return (
    <span aria-hidden className="relative inline-flex shrink-0">
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full',
          sizes.disc,
          unlocked
            ? cn('border-4 text-white', MEDAL_TONES[definition.tone].disc)
            : 'border-2 border-dashed border-outline bg-surface-container-high text-on-surface-variant opacity-45 grayscale',
        )}
      >
        <Icon className={sizes.icon} />
      </span>
      {unlocked && (
        <span
          className={cn(
            'absolute -top-1 -right-1 inline-flex items-center justify-center rounded-full border-2 border-surface-container-lowest bg-gold text-white',
            sizes.star,
          )}
        >
          <Star className={cn('fill-current', sizes.starIcon)} strokeWidth={2} />
        </span>
      )}
    </span>
  )
}
