import { CircleCheck } from 'lucide-react'
import { ActivityIcon } from '@/components/ui'
import { modalityIcon } from '@/constants/activityCatalog'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { cn } from '@/lib/cn'
import { choiceName, isChoiceDone, modalityKey, type CheckInChoice, type MyDay } from '../selection'
import { PickerTitle } from './PickerTitle'

type Props = {
  shortcuts: CheckInChoice[]
  selected: CheckInChoice | null
  day: MyDay
  disabled?: boolean
  onSelect: (choice: CheckInChoice) => void
}

/** "Mais frequentes": até 4 atalhos de 1 toque (modalidade + categoria já escolhidas). */
export function FrequentShortcuts({ shortcuts, selected, day, disabled, onSelect }: Props) {
  if (shortcuts.length === 0) return null
  const selectedKey = selected ? modalityKey(selected.activity.id, choiceName(selected)) : null

  return (
    <section aria-labelledby="frequentes-title" className="flex flex-col gap-2">
      <PickerTitle id="frequentes-title">Mais frequentes</PickerTitle>
      <ul className="flex flex-wrap gap-2">
        {shortcuts.map((choice) => {
          const name = choiceName(choice)
          const key = modalityKey(choice.activity.id, name)
          const done = isChoiceDone(choice, day)
          const isSelected = key === selectedKey
          const tone = CATEGORY_TONE[activityTone(choice.activity)]
          return (
            <li key={key}>
              <button
                type="button"
                aria-pressed={isSelected}
                disabled={disabled || done}
                onClick={() => onSelect(choice)}
                className={cn(
                  'press-3d inline-flex h-10 items-center gap-1.5 rounded-md border-2 px-3 font-display text-label-lg font-extrabold [--press-depth:2px]',
                  'disabled:cursor-not-allowed disabled:opacity-60',
                  isSelected
                    ? cn(tone.selected, 'text-on-surface')
                    : 'border-stroke bg-surface-container-lowest text-on-surface',
                )}
              >
                {done ? (
                  <CircleCheck className="size-4 text-success" aria-hidden />
                ) : (
                  <ActivityIcon
                    icon={modalityIcon(choice.activity.category_key, name, choice.activity.icon)}
                    className={cn('size-4', tone.text)}
                  />
                )}
                {name}
                {done && <span className="sr-only"> (feito hoje)</span>}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
