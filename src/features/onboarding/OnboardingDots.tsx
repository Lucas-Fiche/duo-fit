import { cn } from '@/lib/cn'
import { ACCENT_STYLES } from './accentStyles'
import type { SlideAccent } from './slideTypes'

type Props = { accents: SlideAccent[]; index: number; onSelect: (index: number) => void }

/** Indicador de páginas: o ponto atual cresce (só transform) e ganha a cor do slide. */
export function OnboardingDots({ accents, index, onSelect }: Props) {
  return (
    <div className="flex justify-center gap-1">
      {accents.map((accent, i) => (
        <button
          key={i}
          type="button"
          aria-label={`Ir para o passo ${i + 1} de ${accents.length}`}
          aria-current={i === index ? 'step' : undefined}
          onClick={() => onSelect(i)}
          // Área de toque de 24px em volta do ponto de 8px.
          className="flex size-6 items-center justify-center"
        >
          <span
            className={cn(
              'size-2 rounded-full transition-[transform,background-color] duration-300 motion-reduce:transition-none',
              i === index ? cn(ACCENT_STYLES[accent].dot, 'scale-150') : 'bg-slate-300',
            )}
          />
        </button>
      ))}
    </div>
  )
}
