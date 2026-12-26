import { cn } from '@/lib/cn'

/** "Esforço 4/5" com cinco bolinhas (as preenchidas indicam o nível). `together`: rosa, no card do Treino em Casal. */
export function EffortDots({ effort, together = false }: { effort: number; together?: boolean }) {
  const filled = together ? 'bg-pink-accent' : 'bg-coral'
  const empty = together ? 'bg-pink-line' : 'bg-surface-container-highest'
  return (
    <span className="inline-flex shrink-0 items-center gap-2 font-display text-label-sm font-extrabold text-on-surface-variant">
      <span>Esforço {effort}/5</span>
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <span key={level} className={cn('size-2 rounded-full', level <= effort ? filled : empty)} />
        ))}
      </span>
    </span>
  )
}
