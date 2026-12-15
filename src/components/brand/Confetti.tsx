import type { CSSProperties } from 'react'

const COLORS = ['bg-coral-accent', 'bg-teal-accent', 'bg-tertiary', 'bg-warning']
const PIECES = 18

/**
 * Confete decorativo em CSS puro (sem biblioteca). As posições saem do
 * índice de cada peça, então são sempre as mesmas a cada render.
 */
export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: PIECES }, (_, i) => (
        <span
          key={i}
          className={`confetti-piece absolute top-0 h-2.5 w-1.5 rounded-xs ${COLORS[i % COLORS.length]}`}
          style={
            {
              left: `${(i * 37 + 7) % 100}%`,
              '--confetti-delay': `${(i % 6) * 0.15}s`,
              '--confetti-fall': `${180 + ((i * 53) % 120)}px`,
              '--confetti-spin': `${i % 2 ? 300 : -420}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}
