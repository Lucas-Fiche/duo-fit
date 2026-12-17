import { CircleCheck } from 'lucide-react'
import { ActivityIcon } from '@/components/ui'
import { formatPoints } from '@/constants/activities'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { cn } from '@/lib/cn'
import type { Activity } from '@/types/domain'
import { isActivityDone, type MyDay } from '../selection'
import { PickerTitle } from './PickerTitle'

type Props = {
  habits: Activity[]
  selectedId: string | null
  day: MyDay
  disabled?: boolean
  onSelect: (activity: Activity) => void
}

/** "Hábitos Diários": cards compactos (Água em azul, Dieta em roxo), 1x por dia. */
export function HabitPicker({ habits, selectedId, day, disabled, onSelect }: Props) {
  if (habits.length === 0) return null

  return (
    <section aria-labelledby="habitos-title" className="flex flex-col gap-2">
      <PickerTitle id="habitos-title">Hábitos Diários</PickerTitle>
      <ul className="grid grid-cols-2 gap-2.5">
        {habits.map((habit) => {
          const done = isActivityDone(habit, day)
          const selected = habit.id === selectedId
          const tone = CATEGORY_TONE[activityTone(habit)]
          return (
            <li key={habit.id}>
              <button
                type="button"
                aria-pressed={selected}
                disabled={disabled || done}
                onClick={() => onSelect(habit)}
                className={cn(
                  'flex h-full w-full flex-col items-start gap-2 rounded-2xl border-2 border-b-4 p-3 text-left',
                  'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.99]',
                  'disabled:cursor-not-allowed disabled:active:scale-100',
                  done
                    ? 'border-stroke bg-surface-container-low text-on-surface-variant'
                    : selected
                      ? cn(tone.selected, 'text-on-surface')
                      : 'border-stroke bg-surface-container-lowest text-on-surface',
                )}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-full',
                      done ? 'bg-surface-container-high' : selected ? tone.selectedIcon : tone.icon,
                    )}
                  >
                    <ActivityIcon icon={habit.icon} className="size-[18px]" />
                  </span>
                  <span className={cn('tabular font-display text-label-lg font-extrabold', !done && tone.text)}>
                    {formatPoints(Number(habit.points))}
                  </span>
                </span>
                <span className="font-display text-title-md leading-tight tracking-tight">{habit.name}</span>
                {done && (
                  <span className="inline-flex items-center gap-1 text-body-sm font-medium text-success">
                    <CircleCheck className="size-3.5" aria-hidden /> Feito hoje
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
