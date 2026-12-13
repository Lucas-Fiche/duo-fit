import { useState, type FormEvent } from 'react'
import { Button, Chip, TextField, Toggle } from '@/components/ui'
import { ACTIVITY_ICONS, PROOF_LABELS } from '@/constants/activities'
import { cn } from '@/lib/cn'
import type { ActivityDraft, ProofType } from '@/types/domain'

const PROOF_OPTIONS: ProofType[] = ['live_photo', 'photo_or_print', 'none']

const PROOF_HINTS: Record<ProofType, string> = {
  live_photo: 'Abre a câmera direto: vale só foto tirada na hora.',
  photo_or_print: 'Pode escolher da galeria (ex.: print do app de dieta).',
  none: 'Registro sem foto.',
}

type Props = {
  initial: ActivityDraft
  onSave: (activity: ActivityDraft) => void
  onCancel: () => void
  onRemove?: () => void
}

/** Formulário inline para criar/editar uma atividade do catálogo. */
export function ActivityEditor({ initial, onSave, onCancel, onRemove }: Props) {
  const [activity, setActivity] = useState(initial)
  const update = (patch: Partial<ActivityDraft>) => setActivity((current) => ({ ...current, ...patch }))

  const isValid = activity.name.trim().length > 0 && activity.points > 0

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isValid) onSave({ ...activity, name: activity.name.trim() })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-container-lowest p-3">
      <div className="grid grid-cols-[1fr_6rem] gap-2">
        <TextField
          label="Atividade"
          placeholder="Ex.: Yoga"
          maxLength={40}
          value={activity.name}
          onChange={(e) => update({ name: e.target.value })}
          autoFocus
        />
        <TextField
          label="Pontos"
          type="number"
          inputMode="decimal"
          min={0.5}
          max={99}
          step={0.5}
          value={activity.points || ''}
          onChange={(e) => update({ points: Number(e.target.value) })}
          className="tabular font-mono"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-label-lg">Ícone</span>
        <div className="flex flex-wrap gap-2">
          {Object.entries(ACTIVITY_ICONS).map(([key, Icon]) => (
            <button
              key={key}
              type="button"
              aria-label={`Ícone ${key}`}
              aria-pressed={activity.icon === key}
              onClick={() => update({ icon: key })}
              className={cn(
                'inline-flex size-10 items-center justify-center rounded-md transition duration-[120ms]',
                activity.icon === key ? 'bg-primary text-on-primary' : 'bg-surface-container-low text-on-surface-variant',
              )}
            >
              <Icon className="size-5" aria-hidden />
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-label-lg">Comprovação</span>
        <div className="flex flex-wrap gap-2">
          {PROOF_OPTIONS.map((proof) => (
            <Chip key={proof} selected={activity.proof === proof} onClick={() => update({ proof })}>
              {PROOF_LABELS[proof]}
            </Chip>
          ))}
        </div>
        <span className="text-body-sm text-on-surface-variant">{PROOF_HINTS[activity.proof]}</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-label-lg">Conta como treino</span>
          <span className="text-body-sm text-on-surface-variant">Mantém o streak e devolve o Day Off usado no dia.</span>
        </div>
        <Toggle
          label="Conta como treino"
          checked={activity.countsAsWorkout}
          onChange={(countsAsWorkout) => update({ countsAsWorkout })}
        />
      </div>

      <div className="flex items-center gap-2">
        {onRemove && (
          <Button variant="ghost" size="md" onClick={onRemove} className="text-error hover:bg-error-container">
            Remover
          </Button>
        )}
        <div className="ml-auto flex gap-2">
          <Button variant="tonal" size="md" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" size="md" disabled={!isValid}>
            Salvar
          </Button>
        </div>
      </div>
    </form>
  )
}
