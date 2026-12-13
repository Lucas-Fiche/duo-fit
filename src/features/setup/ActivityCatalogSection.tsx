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
  return { id: crypto.randomUUID(), name: '', icon: 'heart-pulse', points: 1, proof: 'live_photo', countsAsWorkout: true }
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
    <SetupSection title="3. Catálogo de Pontos">
      <p className="-mt-2 text-body-sm text-on-surface-variant">Cada atividade vale 1x por dia por pessoa.</p>

      <ul className="flex flex-col gap-2">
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
            <li key={activity.id} className="flex items-center gap-3 rounded-md bg-surface-container-low px-3 py-2.5">
              <Icon className="size-5 shrink-0 text-primary" aria-hidden />
              <span className="min-w-0 flex-1 text-body-md">
                <span className="font-semibold">{activity.name}</span>
                <span className="text-on-surface-variant">
                  {' '}
                  • {formatPoints(activity.points)} • {PROOF_LABELS[activity.proof]}
                </span>
              </span>
              <IconButton label={`Editar ${activity.name}`} onClick={() => setEditingId(activity.id)} className="bg-transparent">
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
          className="flex h-11 items-center justify-center gap-1 rounded-md border border-dashed border-outline text-label-lg text-primary"
        >
          <Plus className="size-4" aria-hidden /> Adicionar atividade
        </button>
      )}
    </SetupSection>
  )
}
