import { ActivityIcon } from '@/components/ui'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { cn } from '@/lib/cn'
import { formatGain } from '@/lib/format'
import type { Activity } from '@/types/domain'
import { isActivityDone, type MyDay } from '../selection'
import { DoneTodayTag } from './DoneTodayTag'
import { optionCardClasses } from './optionCard'
import { PickerTitle } from './PickerTitle'

type Props = {
  habits: Activity[]
  day: MyDay
  disabled?: boolean
  onSelect: (activity: Activity) => void
}

/** "Hábitos Diários": cards compactos (Água em azul, Dieta em verde), 1x por dia. */
export function HabitPicker({ habits, day, disabled, onSelect }: Props) {
  if (habits.length === 0) return null

  return (
    <section aria-labelledby="habitos-title" className="flex flex-col gap-2">
      <PickerTitle id="habitos-title">Hábitos Diários</PickerTitle>
      <ul className="grid grid-cols-2 gap-2.5">
        {habits.map((habit) => {
          const done = isActivityDone(habit, day)
          const tone = CATEGORY_TONE[activityTone(habit)]
          return (
            <li key={habit.id}>
              <button
                type="button"
                disabled={disabled || done}
                onClick={() => onSelect(habit)}
                className={optionCardClasses(done, 'flex h-full flex-col items-start gap-2 rounded-2xl p-3')}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span
                    className={cn(
                      'flex size-9 items-center justify-center rounded-full',
                      done ? 'bg-surface-container-high' : tone.icon,
                    )}
                  >
                    <ActivityIcon icon={habit.icon} className="size-[18px]" />
                  </span>
                  <span className={cn('tabular font-display text-label-lg font-extrabold', !done && tone.text)}>
                    {formatGain(Number(habit.points))}
                  </span>
                </span>
                <span className="font-display text-title-md leading-tight tracking-tight">{habit.name}</span>
                {done && <DoneTodayTag />}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
