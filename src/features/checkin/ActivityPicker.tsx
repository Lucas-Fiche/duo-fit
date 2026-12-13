import { CircleCheck } from 'lucide-react'
import { formatPoints, getActivityIcon } from '@/constants/activities'
import { cn } from '@/lib/cn'
import type { Activity } from '@/types/domain'

type Props = {
  activities: Activity[]
  selectedId: string | null
  doneIds: Set<string>
  disabled?: boolean
  onSelect: (activity: Activity) => void
}

/** Lista "Escolha a atividade". Atividades já feitas hoje ficam bloqueadas. */
export function ActivityPicker({ activities, selectedId, doneIds, disabled, onSelect }: Props) {
  const allDone = activities.every((activity) => doneIds.has(activity.id))

  return (
    <section aria-labelledby="activity-picker-title" className="flex flex-col gap-2">
      <h2 id="activity-picker-title" className="text-label-lg">
        Escolha a atividade
      </h2>

      <ul className="flex flex-col gap-2" role="radiogroup">
        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.icon)
          const isDone = doneIds.has(activity.id)
          const isSelected = activity.id === selectedId

          return (
            <li key={activity.id}>
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={disabled || isDone}
                onClick={() => onSelect(activity)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-md border px-3 py-3 text-left transition duration-[120ms]',
                  isSelected
                    ? 'border-primary bg-primary-soft text-primary'
                    : 'border-outline-variant bg-surface-container-lowest text-on-surface',
                  isDone && 'border-transparent bg-surface-container-low text-on-surface-variant',
                  'disabled:cursor-not-allowed',
                )}
              >
                <Icon className={cn('size-5 shrink-0', isDone ? 'text-on-surface-variant' : 'text-primary')} aria-hidden />
                <span className="flex flex-1 flex-col">
                  <span className={cn('text-label-lg', isSelected && 'font-bold')}>{activity.name}</span>
                  {isDone && <span className="tabular text-body-sm">{formatPoints(activity.points)}</span>}
                </span>
                {isDone ? (
                  <span className="inline-flex items-center gap-1 text-label-sm text-success">
                    <CircleCheck className="size-3.5" aria-hidden /> Concluído hoje
                  </span>
                ) : (
                  <span className="tabular font-mono text-mono-md">{formatPoints(activity.points)}</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {allDone && (
        <p className="text-center text-body-sm text-on-surface-variant">Você já registrou todas as atividades de hoje 🎉</p>
      )}
    </section>
  )
}
