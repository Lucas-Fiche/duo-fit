import { cn } from '@/lib/cn'

/**
 * "Esforço 4/5" com cinco bolinhas (as preenchidas indicam o nível).
 * onColor: versão para o card colorido do treino em casal (texto branco,
 * bolinhas douradas e vazias translúcidas, para não sumirem no roxo).
 */
export function EffortDots({ effort, onColor = false }: { effort: number; onColor?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-2 font-display text-label-sm font-extrabold',
        onColor ? 'text-white/90' : 'text-on-surface-variant',
      )}
    >
      <span>Esforço {effort}/5</span>
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <span
            key={level}
            className={cn(
              'size-2 rounded-full',
              level <= effort
                ? onColor
                  ? 'bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.45)]'
                  : 'bg-coral'
                : onColor
                  ? 'bg-white/25 ring-1 ring-white/20'
                  : 'bg-surface-container-highest',
            )}
          />
        ))}
      </span>
    </span>
  )
}
