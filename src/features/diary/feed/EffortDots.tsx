import { cn } from '@/lib/cn'

/** "Esforço 4/5" com cinco bolinhas (as preenchidas indicam o nível). */
export function EffortDots({ effort }: { effort: number }) {
  return (
    <span className="inline-flex items-center gap-2 font-display text-label-sm font-extrabold text-on-surface-variant">
      <span>Esforço {effort}/5</span>
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className={cn('size-2 rounded-full', level <= effort ? 'bg-coral' : 'bg-surface-container-highest')}
          />
        ))}
      </span>
    </span>
  )
}
