import { cn } from '@/lib/cn'

/** "Esforço 4/5" com cinco bolinhas (as preenchidas indicam o nível). */
export function EffortDots({ effort }: { effort: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-label-sm text-on-surface-variant">
      <span>Esforço {effort}/5</span>
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className={cn('size-1.5 rounded-full', level <= effort ? 'bg-primary' : 'bg-surface-container-high')}
          />
        ))}
      </span>
    </span>
  )
}
