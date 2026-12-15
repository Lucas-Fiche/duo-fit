import { Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import { IconButton } from '@/components/ui'
import { formatPoints, getActivityIcon, MAX_ACTIVITIES, PROOF_LABELS } from '@/constants/activities'
import { WATER_ICON } from '@/constants/water'
import type { ActivityDraft } from '@/types/domain'
import { ActivityEditor } from './ActivityEditor'
import { ActivityCatalogSheet } from './catalog/ActivityCatalogSheet'
import { SetupSection } from './SetupSection'

type Props = {
  activities: ActivityDraft[]
  onSave: (activity: ActivityDraft) => void
  onRemove: (activityId: string) => void
  /** Concluir do Catálogo de Modalidades. */
  onApplyCatalog: (add: ActivityDraft[], removeIds: string[]) => void
}

const NEW_ACTIVITY_ID = 'new'

function emptyActivity(name = ''): ActivityDraft {
  return {
    id: crypto.randomUUID(),
    name,
    icon: 'heart-pulse',
    points: 1,
    proof: 'live_photo',
    countsAsWorkout: true,
  }
}

export function ActivityCatalogSection({ activities, onSave, onRemove, onApplyCatalog }: Props) {
  // Qual atividade está aberta para edição ('new' = criando uma nova).
  const [editingId, setEditingId] = useState<string | null>(null)
  const [newActivity, setNewActivity] = useState<ActivityDraft>(() => emptyActivity())
  const [catalogOpen, setCatalogOpen] = useState(false)
  const isFull = activities.length >= MAX_ACTIVITIES

  /** Só pode existir uma Meta de Água: bloqueia a gota se outra atividade já a usa. */
  const isWaterTaken = (exceptId: string | null) =>
    activities.some((activity) => activity.id !== exceptId && activity.icon === WATER_ICON)

  function handleSave(activity: ActivityDraft) {
    onSave(activity)
    setEditingId(null)
  }

  /** Abre o formulário de atividade personalizada (já com um nome, se veio da busca do catálogo). */
  function startNew(name = '') {
    setNewActivity(emptyActivity(name))
    setEditingId(NEW_ACTIVITY_ID)
    setCatalogOpen(false)
  }

  return (
    <SetupSection step={3} title="Catálogo de Pontos">
      <p className="-mt-2 text-body-sm text-on-surface-variant">
        Cada atividade vale 1x por dia por pessoa.{' '}
        <span className="tabular font-display font-extrabold text-on-surface">
          {activities.length}/{MAX_ACTIVITIES}
        </span>
      </p>

      <ul className="flex flex-col gap-2.5">
        {activities.map((activity) => {
          if (editingId === activity.id) {
            return (
              <li key={activity.id}>
                <ActivityEditor
                  initial={activity}
                  waterTaken={isWaterTaken(activity.id)}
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
                  {activity.icon === WATER_ICON ? ' • Garrafinhas, sem foto' : ` • ${PROOF_LABELS[activity.proof]}`}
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
        <ActivityEditor
          initial={newActivity}
          waterTaken={isWaterTaken(null)}
          onSave={handleSave}
          onCancel={() => setEditingId(null)}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {/* Mesmo visual do botão "outline", mas com altura mínima (não fixa): em
              telas estreitas o texto pode quebrar em 2 linhas sem vazar. */}
          <button
            type="button"
            onClick={() => setCatalogOpen(true)}
            className="press-3d flex min-h-12 w-full items-center justify-center gap-1.5 rounded-md border-2 border-stroke bg-surface-container-lowest px-4 py-2 font-display text-[15px] leading-tight font-extrabold text-primary [--press-depth:2px] hover:bg-primary-soft"
          >
            <Plus className="size-4 shrink-0" aria-hidden /> Explorar catálogo de modalidades
          </button>
          <button
            type="button"
            onClick={() => startNew()}
            disabled={isFull}
            className="flex h-12 items-center justify-center gap-1 rounded-md border-2 border-dashed border-stroke font-display text-label-lg font-extrabold text-primary disabled:text-on-surface-variant disabled:opacity-60"
          >
            <Plus className="size-4" aria-hidden /> Criar atividade personalizada
          </button>
          {isFull && (
            <p className="text-center text-body-sm text-on-surface-variant">
              Limite de {MAX_ACTIVITIES} atividades atingido. Remova uma para criar outra.
            </p>
          )}
        </div>
      )}

      {catalogOpen && (
        <ActivityCatalogSheet
          activities={activities}
          onConfirm={onApplyCatalog}
          onCreateCustom={startNew}
          onClose={() => setCatalogOpen(false)}
        />
      )}
    </SetupSection>
  )
}
