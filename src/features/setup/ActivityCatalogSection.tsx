import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/ui'
import { formatPoints, getActivityIcon, PROOF_LABELS } from '@/constants/activities'
import type { ActivityDraft } from '@/types/domain'
import { ActivityEditor } from './ActivityEditor'
import { SetupSection } from './SetupSection'

type Props = {
  activities: ActivityDraft[]
  onSave: (activity: ActivityDraft) => void
  onRemove: (activityId: string) => void
}

const NEW_ACTIVITY_ID = 'new'

function emptyActivity(): ActivityDraft {
  return {
    id: crypto.randomUUID(),
    name: '',
    icon: 'heart-pulse',
    points: 1,
    proof: 'live_photo',
    countsAsWorkout: true,
  }
}

export function ActivityCatalogSection({ activities, onSave, onRemove }: Props) {
  // Qual atividade está aberta para edição ('new' = criando uma nova).
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newActivity, setNewActivity] = useState<ActivityDraft>(emptyActivity)

  function handleSave(activity: ActivityDraft) {
    onSave(activity)
    setEditingId(null)
  }

  function startNew() {
    setNewActivity(emptyActivity())
    setEditingId(NEW_ACTIVITY_ID)
  }

  return (
    <SetupSection step={3} title="Catálogo de Pontos">
      <p className="-mt-2 text-body-sm text-on-surface-variant">Cada atividade vale 1x por dia por pessoa.</p>

      <ul className="flex flex-col gap-2.5">
        {activities.map((activity) => {
          if (editingId === activity.id) {
            return (
              <li key={activity.id}>
                <ActivityEditor
                  initial={activity}
                  onSave={handleSave}
                  onCancel={() => setEditingId(null)}
                  onRemove={() => {
                    onRemove(activity.id)
                    setEditingId(null)
                  }}
                />
              </li>
            )
          }

          const Icon = getActivityIcon(activity.icon)
          return (
            <li
              key={activity.id}
              className="flex items-center gap-3 rounded-md border-2 border-stroke bg-surface-container-lowest px-3 py-2.5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-display text-title-md tracking-tight text-on-surface">
                  {activity.name}
                </span>
                <span className="text-body-sm text-on-surface-variant">
                  <strong className="tabular font-display font-extrabold text-primary">
                    {formatPoints(activity.points)}
                  </strong>
                  {` • ${PROOF_LABELS[activity.proof]}`}
                </span>
              </span>
              <IconButton label={`Editar ${activity.name}`} onClick={() => setEditingId(activity.id)}>
                <Pencil className="size-4" />
              </IconButton>
            </li>
          )
        })}
      </ul>

      {editingId === NEW_ACTIVITY_ID ? (
        <ActivityEditor initial={newActivity} onSave={handleSave} onCancel={() => setEditingId(null)} />
      ) : (
        <button
          type="button"
          onClick={startNew}
          className="flex h-12 items-center justify-center gap-1 rounded-md border-2 border-dashed border-stroke font-display text-label-lg font-extrabold text-primary"
        >
          <Plus className="size-4" aria-hidden /> Adicionar atividade
        </button>
      )}
    </SetupSection>
  )
}
