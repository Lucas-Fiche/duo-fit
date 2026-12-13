import { cn } from '@/lib/cn'

const EFFORT_LABELS = ['Leve', 'Moderado', 'Puxado', 'Intenso', 'Máximo']

type Props = { value: number; onChange: (value: number) => void }

/** "Nível de esforço" de 1 a 5. */
export function EffortSelector({ value, onChange }: Props) {
  return (
    <section className="flex flex-col gap-2" aria-labelledby="effort-title">
      <div className="flex items-center justify-between">
        <h2 id="effort-title" className="text-label-lg">
          Nível de esforço
        </h2>
        <span className="tabular font-mono text-mono-md text-primary">
          {value} / 5 — {EFFORT_LABELS[value - 1]}
        </span>
      </div>
      <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-labelledby="effort-title">
        {EFFORT_LABELS.map((label, index) => {
          const level = index + 1
          const isSelected = level === value
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${level} — ${label}`}
              onClick={() => onChange(level)}
              className={cn(
                'tabular h-10 rounded-full text-label-lg transition duration-[120ms]',
                isSelected ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface',
              )}
            >
              {level}
            </button>
          )
        })}
      </div>
    </section>
  )
}
