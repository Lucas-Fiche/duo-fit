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

type RowState = 'idle' | 'selected' | 'done'

/** Classes de cada estado da opção (um mapa só, para as cores não brigarem entre si). */
const ROW: Record<RowState, { row: string; icon: string; points: string }> = {
  idle: {
    row: 'border-stroke bg-surface-container-lowest text-on-surface',
    icon: 'bg-primary-soft text-primary',
    points: 'text-on-surface',
  },
  selected: {
    row: 'border-coral bg-primary-soft text-on-surface',
    icon: 'bg-coral text-white',
    points: 'text-primary',
  },
  done: {
    row: 'border-stroke bg-surface-container-low text-on-surface-variant',
    icon: 'bg-surface-container-high text-on-surface-variant',
    points: 'text-on-surface-variant',
  },
}

/** Lista "Escolha a atividade": opções táteis. Atividades já feitas hoje ficam bloqueadas. */
export function ActivityPicker({ activities, selectedId, doneIds, disabled, onSelect }: Props) {
  const allDone = activities.every((activity) => doneIds.has(activity.id))

  return (
    <section aria-labelledby="activity-picker-title" className="flex flex-col gap-2.5">
      <h2 id="activity-picker-title" className="px-1 font-display text-headline-md tracking-tight text-on-surface">
        Escolha a atividade
      </h2>

      <ul className="flex flex-col gap-2.5" role="radiogroup">
        {activities.map((activity) => {
          const Icon = getActivityIcon(activity.icon)
          const state: RowState = doneIds.has(activity.id) ? 'done' : activity.id === selectedId ? 'selected' : 'idle'
          const styles = ROW[state]

          return (
            <li key={activity.id}>
              <button
                type="button"
                role="radio"
                aria-checked={state === 'selected'}
                disabled={disabled || state === 'done'}
                onClick={() => onSelect(activity)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-3 text-left',
                  'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.99]',
                  'disabled:cursor-not-allowed disabled:active:scale-100',
                  styles.row,
                )}
              >
                <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', styles.icon)}>
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-display text-title-md tracking-tight">{activity.name}</span>
                  {state === 'done' && (
                    <span className="inline-flex items-center gap-1 text-body-sm font-medium text-success">
                      <CircleCheck className="size-3.5" aria-hidden /> Concluído hoje
                    </span>
                  )}
                </span>
                <span
                  className={cn('tabular font-display text-title-md font-extrabold whitespace-nowrap', styles.points)}
                >
                  {formatPoints(activity.points)}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {allDone && (
        <p className="px-1 text-center text-body-sm text-on-surface-variant">
          Você já registrou todas as atividades de hoje 🎉
        </p>
      )}
    </section>
  )
}
