import { useState, type FormEvent } from 'react'
import { Button, Chip, TextField, Toggle } from '@/components/ui'
import { ACTIVITY_ICON_LIST, PROOF_LABELS } from '@/constants/activities'
import { WATER_ICON } from '@/constants/water'
import { getActivityPointsError, MAX_ACTIVITY_POINTS, MIN_ACTIVITY_POINTS } from '@/lib/activityPoints'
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
  /** Outra atividade do desafio já é a Meta de Água: a gota fica bloqueada (só 1 por desafio). */
  waterTaken?: boolean
}

/** Formulário inline para criar/editar uma atividade do catálogo. */
export function ActivityEditor({ initial, onSave, onCancel, onRemove, waterTaken = false }: Props) {
  const [activity, setActivity] = useState(initial)
  const update = (patch: Partial<ActivityDraft>) => setActivity((current) => ({ ...current, ...patch }))

  // Texto do campo separado do número: assim "0", "-3" ou vazio continuam
  // visíveis enquanto a pessoa digita, com a explicação embaixo.
  const [pointsText, setPointsText] = useState(String(initial.points))
  const pointsError =
    pointsText.trim() === '' ? 'Informe quantos pontos a atividade vale.' : getActivityPointsError(activity.points)

  const isValid = activity.name.trim().length > 0 && pointsError === null

  function changePoints(value: string) {
    setPointsText(value)
    update({ points: Number(value.replace(',', '.')) })
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (isValid) onSave({ ...activity, name: activity.name.trim() })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-md border-2 border-coral bg-surface-container-lowest p-3"
    >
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
          min={MIN_ACTIVITY_POINTS}
          max={MAX_ACTIVITY_POINTS}
          step={0.5}
          value={pointsText}
          onChange={(e) => changePoints(e.target.value)}
          aria-invalid={pointsError !== null}
          aria-describedby="activity-points-help"
          className="tabular font-mono"
        />
      </div>
      {/* Fora da coluna estreita do campo, para a explicação caber numa linha. */}
      <p
        id="activity-points-help"
        className={cn('-mt-2 text-body-sm', pointsError ? 'text-error' : 'text-on-surface-variant')}
      >
        {pointsError ?? `De ${MIN_ACTIVITY_POINTS.toLocaleString('pt-BR')} a ${MAX_ACTIVITY_POINTS} pontos.`}
      </p>

      <div className="flex flex-col gap-1.5">
        <span className="font-display text-label-lg font-extrabold text-on-surface">Ícone</span>
        {/* Grade de 8 colunas: os 32 ícones cabem em 4 linhas sem esticar o formulário. */}
        <div className="grid grid-cols-8 gap-1.5">
          {ACTIVITY_ICON_LIST.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              aria-label={`Ícone: ${label}`}
              aria-pressed={activity.icon === key}
              disabled={waterTaken && key === WATER_ICON}
              onClick={() => update({ icon: key })}
              className={cn(
                'inline-flex aspect-square w-full items-center justify-center rounded-md border-2 transition duration-[120ms] disabled:cursor-not-allowed disabled:opacity-40',
                activity.icon === key
                  ? 'border-coral bg-coral text-white'
                  : 'border-stroke bg-surface-container-lowest text-on-surface-variant',
              )}
            >
              <Icon className="size-5" aria-hidden />
            </button>
          ))}
        </div>
        <span
          className={cn(
            'text-body-sm',
            activity.icon === WATER_ICON ? 'font-extrabold text-water' : 'text-on-surface-variant',
          )}
        >
          {waterTaken
            ? '💧 Gota = Meta de Água: este desafio já tem uma.'
            : '💧 Gota = Meta de Água (garrafinhas): cada um bate a própria meta diária, sem foto.'}
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-display text-label-lg font-extrabold text-on-surface">Comprovação</span>
        {/* Meta de Água não tem foto: a escolha de comprovação não se aplica. */}
        {activity.icon === WATER_ICON ? (
          <span className="text-body-sm text-on-surface-variant">Sem foto: a Meta de Água usa as garrafinhas.</span>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {PROOF_OPTIONS.map((proof) => (
                <Chip key={proof} selected={activity.proof === proof} onClick={() => update({ proof })}>
                  {PROOF_LABELS[proof]}
                </Chip>
              ))}
            </div>
            <span className="text-body-sm text-on-surface-variant">{PROOF_HINTS[activity.proof]}</span>
          </>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-display text-label-lg font-extrabold text-on-surface">Conta como treino</span>
          <span className="text-body-sm text-on-surface-variant">
            Mantém o streak e devolve o Day Off usado no dia.
          </span>
        </div>
        <Toggle
          label="Conta como treino"
          checked={activity.countsAsWorkout}
          onChange={(countsAsWorkout) => update({ countsAsWorkout })}
        />
      </div>

      <div className="flex items-center gap-2">
        {onRemove && (
          <Button variant="danger-outline" size="md" onClick={onRemove}>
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
