import { useId } from 'react'
import { cn } from '@/lib/cn'

/** Contorno da gota (o mesmo do ícone Droplet), numa grade de 24×24. */
const DROP = 'M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z'
/** Água: crista ondulada (uma onda a cada 12) e o corpo até o fundo. Sobra uma onda à direita, porque ela anda 12 para a esquerda. */
const WATER = 'M0 3q3-1.6 6 0t6 0 6 0 6 0 6 0 6 0V24H0Z'

/**
 * Gota que enche e esvazia enquanto `waiting` (.water-gauge, em index.css) e fica cheia
 * e parada quando a espera acaba. Só decoração: o texto ao lado diz o que falta.
 */
export function WaterDropGauge({ waiting, className }: { waiting: boolean; className?: string }) {
  const clipId = useId()
  return (
    <svg viewBox="3.5 1.5 17 22" aria-hidden className={cn('water-gauge', waiting && 'is-waiting', className)}>
      <clipPath id={clipId}>
        <path d={DROP} />
      </clipPath>
      <path d={DROP} className="fill-white" />
      <g clipPath={`url(#${clipId})`}>
        <g className="water-gauge-level">
          <path d={WATER} className="water-gauge-wave fill-water-fill" />
        </g>
      </g>
      <path d={DROP} className="fill-none stroke-water-shade" strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  )
}
