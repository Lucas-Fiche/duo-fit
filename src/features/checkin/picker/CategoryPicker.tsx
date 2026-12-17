import { ChevronRight, CircleCheck } from 'lucide-react'
import { ActivityIcon } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { categoryExamples, findWorkoutCategory } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'
import type { Activity } from '@/types/domain'
import { isActivityDone, type CheckInChoice, type MyDay } from '../selection'
import { PickerTitle } from './PickerTitle'

type Props = {
  categories: Activity[]
  selected: CheckInChoice | null
  day: MyDay
  disabled?: boolean
  /** Toque no card: categoria abre o seletor de modalidades; atividade antiga já é escolhida. */
  onPick: (activity: Activity) => void
}

/** Selo discreto: a categoria já pontuou hoje no X1 (outra modalidade soma só para a meta). */
function ScoredBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-success-container px-2 py-0.5 text-[12px] font-bold text-success">
      ✓ X1 hoje
    </span>
  )
}

/** "Categorias de Treino": cards táteis coral das categorias ativas no desafio. */
export function CategoryPicker({ categories, selected, day, disabled, onPick }: Props) {
  if (categories.length === 0) return null

  return (
    <section aria-labelledby="categorias-title" className="flex flex-col gap-2">
      <PickerTitle id="categorias-title">Categorias de Treino</PickerTitle>
      <ul className="flex flex-col gap-2.5">
        {categories.map((activity) => {
          const category = findWorkoutCategory(activity.category_key)
          const isSelected = selected?.activity.id === activity.id
          const done = isActivityDone(activity, day)
          const scored = category !== undefined && day.scoredActivityIds.has(activity.id)
          // Escolhida: mostra a modalidade; senão, exemplos do que tem dentro.
          const subtitle =
            isSelected && selected.modality ? selected.modality : category ? categoryExamples(category) : null

          return (
            <li key={activity.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                aria-haspopup={category ? 'dialog' : undefined}
                disabled={disabled || done}
                onClick={() => onPick(activity)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3 text-left',
                  'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.99]',
                  'disabled:cursor-not-allowed disabled:active:scale-100',
                  done
                    ? 'border-stroke bg-surface-container-low text-on-surface-variant'
                    : isSelected
                      ? 'border-coral bg-primary-soft text-on-surface'
                      : 'border-stroke bg-surface-container-lowest text-on-surface',
                )}
              >
                <span
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-full',
                    done
                      ? 'bg-surface-container-high text-on-surface-variant'
                      : isSelected
                        ? 'bg-coral text-white'
                        : 'bg-primary-soft text-primary',
                  )}
                >
                  <ActivityIcon icon={activity.icon} className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-display text-title-md tracking-tight">{activity.name}</span>
                    {scored && <ScoredBadge />}
                  </span>
                  {subtitle && (
                    <span
                      className={cn(
                        'truncate text-body-sm',
                        isSelected && selected.modality ? 'font-bold text-primary' : 'text-on-surface-variant',
                      )}
                    >
                      {subtitle}
                    </span>
                  )}
                  {done && (
                    <span className="inline-flex items-center gap-1 text-body-sm font-medium text-success">
                      <CircleCheck className="size-3.5" aria-hidden /> Concluído hoje
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    'tabular font-display text-title-md font-extrabold whitespace-nowrap',
                    done ? 'text-on-surface-variant' : 'text-primary',
                  )}
                >
                  {formatPoints(Number(activity.points))}
                </span>
                {category && !done && <ChevronRight className="size-4 shrink-0 text-on-surface-variant" aria-hidden />}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
