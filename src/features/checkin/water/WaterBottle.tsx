import { useId } from 'react'
import { cn } from '@/lib/cn'

type WaterBottleProps = { filled: boolean; bonus: boolean }

/**
 * Garrafinha de 500 ml desenhada em SVG. A água sobe com transform (barato
 * de animar); as garrafas "bônus" (depois da meta) têm contorno tracejado.
 */
export function WaterBottle({ filled, bonus }: WaterBottleProps) {
  const clipId = useId()
  // Corpo da garrafa (usado no contorno e como máscara da água).
  const body = 'M9 12 h14 v3 c3 2 5 4 5 8 v28 a5 5 0 0 1 -5 5 h-14 a5 5 0 0 1 -5 -5 v-28 c0 -4 2 -6 5 -8 z'
  return (
    <svg viewBox="0 0 32 60" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <path d={body} />
        </clipPath>
      </defs>
      {/* Tampa */}
      <rect
        x="11"
        y="4"
        width="10"
        height="7"
        rx="2"
        className={cn('transition-colors duration-200', filled ? 'fill-water-shade' : 'fill-stroke')}
      />
      {/* Fundo vazio */}
      <path d={body} className="fill-surface-container-low" />
      {/* Água */}
      <g clipPath={`url(#${clipId})`}>
        <rect
          x="0"
          y="12"
          width="32"
          height="48"
          className="origin-bottom fill-water-fill transition-transform duration-200 ease-out [transform-box:fill-box]"
          style={{ transform: filled ? 'scaleY(1)' : 'scaleY(0)' }}
        />
        {/* Brilho */}
        <rect x="8" y="22" width="3" height="22" rx="1.5" className="fill-white/50" />
      </g>
      {/* Contorno */}
      <path
        d={body}
        fill="none"
        strokeWidth="2"
        strokeDasharray={bonus && !filled ? '4 3' : undefined}
        className={cn('transition-colors duration-200', filled ? 'stroke-water-shade' : 'stroke-outline-variant')}
      />
    </svg>
  )
}
