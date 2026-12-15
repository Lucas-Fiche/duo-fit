import { Droplet, Lock, Sparkles } from 'lucide-react'
import { Stepper, TextField } from '@/components/ui'
import {
  BOTTLE_ML,
  formatLiters,
  MAX_WATER_GOAL_ML,
  MIN_WATER_GOAL_ML,
  parseWeight,
  suggestWaterGoal,
} from '@/constants/water'

type WaterGoalSectionProps = {
  goalMl: number
  onGoalChange: (goalMl: number) => void
  weightText: string
  onWeightTextChange: (text: string) => void
}

/**
 * "Meta de Hidratação 💧" no Editar Perfil: peso opcional (privado) gera
 * uma sugestão de meta (peso × 35 ml); a meta em si vai de 1 a 6 L.
 */
export function WaterGoalSection({ goalMl, onGoalChange, weightText, onWeightTextChange }: WaterGoalSectionProps) {
  const weight = parseWeight(weightText)
  const weightError = weightText.trim() && weight === null ? 'Informe um peso entre 20 e 400 kg' : undefined
  const suggestion = weight === null ? null : suggestWaterGoal(weight)

  return (
    <section aria-labelledby="water-goal-title" className="flex flex-col gap-4 border-t-2 border-stroke pt-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-water-container text-water">
          <Droplet className="size-5" aria-hidden />
        </span>
        <span className="flex flex-col">
          <h3 id="water-goal-title" className="font-display text-title-md tracking-tight text-on-surface">
            Meta de Hidratação 💧
          </h3>
          <span className="text-body-sm text-on-surface-variant">Quanto você precisa beber por dia para pontuar.</span>
        </span>
      </div>

      <div className="flex flex-col gap-1.5">
        <TextField
          label="Seu peso (opcional)"
          inputMode="decimal"
          placeholder="Ex.: 70"
          value={weightText}
          maxLength={5}
          onChange={(event) => onWeightTextChange(event.target.value)}
          error={weightError}
        />
        <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>
            <strong className="font-extrabold">Privado</strong> — apenas você vê este dado, usado para calcular sua meta
            ideal.
          </span>
        </p>
      </div>

      {suggestion !== null && suggestion !== goalMl && (
        <button
          type="button"
          onClick={() => onGoalChange(suggestion)}
          className="press-3d flex items-center gap-2 rounded-md border-2 border-water-line bg-water-container px-3 py-2.5 text-left font-display text-label-lg font-extrabold text-on-water-container [--press-depth:2px]"
        >
          <Sparkles className="size-4 shrink-0" aria-hidden />
          Usar meta sugerida: {formatLiters(suggestion)} por dia
        </button>
      )}

      <div className="flex items-center justify-between gap-3">
        <span className="flex flex-col">
          <span className="font-display text-label-lg font-extrabold text-on-surface">Meta diária</span>
          <span className="text-body-sm text-on-surface-variant">{goalMl / BOTTLE_ML} garrafinhas de 500 ml</span>
        </span>
        <Stepper
          label="meta diária de água"
          value={goalMl}
          onChange={onGoalChange}
          min={MIN_WATER_GOAL_ML}
          max={MAX_WATER_GOAL_ML}
          step={BOTTLE_ML}
          formatValue={formatLiters}
          valueWidthClassName="w-16"
          valueClassName="text-water"
        />
      </div>
    </section>
  )
}
