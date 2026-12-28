import coupleBadge from '@/assets/brand/selo-treino-casal.webp'
import { cn } from '@/lib/cn'

/**
 * Selo 3D "Treino em Casal" (dois corações sobre um halter, com a faixa rosa), nos check-ins
 * de treino junto. WebP de 348px com fundo transparente (~25 KB), exibido a
 * até 116px: nítido em tela 3x. O tamanho e a posição vêm de quem usa.
 */
export function CoupleWorkoutBadge({ className }: { className?: string }) {
  return (
    <img
      src={coupleBadge}
      alt="Treino em casal: valeu para os dois"
      width={104}
      height={104}
      decoding="async"
      draggable={false}
      className={cn(
        'pointer-events-none shrink-0 rotate-[3deg] object-contain drop-shadow-[0_10px_18px_rgba(131,24,67,0.35)] select-none',
        className,
      )}
    />
  )
}
