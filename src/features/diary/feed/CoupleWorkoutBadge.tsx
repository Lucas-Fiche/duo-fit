import coupleBadge from '@/assets/brand/couple-workout-badge.webp'
import { cn } from '@/lib/cn'

/**
 * Selo "Treino em Casal" (as duas capivaras), nos check-ins de treino junto.
 * WebP de 240px, exibido a até 80px (nítido em tela retina).
 */
export function CoupleWorkoutBadge({ className }: { className?: string }) {
  return (
    <img
      src={coupleBadge}
      alt="Treino em casal: valeu para os dois"
      width={80}
      height={80}
      decoding="async"
      draggable={false}
      className={cn('aspect-square shrink-0 drop-shadow-md select-none', className)}
    />
  )
}
