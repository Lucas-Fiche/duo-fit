import { settingsToActivities } from '@/constants/activityCatalog'
import { GOAL_INTENSITIES, suggestCoopGoal } from '@/lib/coopGoal'
import { CustomGoalForm } from './CustomGoalForm'
import { GoalCard } from './GoalCard'
import type { ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  /** Erro da tentativa de criar (meta digitada e não adicionada). */
  error?: string
}

/**
 * Meta do casal por intensidade (Leve / Equilibrado / Intenso). Os valores
 * são calculados a cada render a partir da duração e do catálogo, então
 * mudam sozinhos quando o casal edita essas partes. A meta personalizada
 * vira um 4º card, com um número que não é mais recalculado.
 */
export function CoopGoalSelector({ draft, onChange, error }: Props) {
  // Escolher um card também fecha o formulário: a pessoa decidiu por outra meta.
  const select = (coopGoalMode: ChallengeDraft['coopGoalMode']) => onChange({ coopGoalMode, goalInput: null })

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-display text-title-md tracking-tight text-on-surface">Meta de pontos do casal</h3>
        <p className="text-body-sm text-on-surface-variant">
          Calculada pela duração e pelos pontos das categorias. Muda sozinha se vocês editarem essas partes.
        </p>
      </div>

      <div role="radiogroup" aria-label="Meta de pontos do casal" className="flex flex-col gap-2">
        {GOAL_INTENSITIES.map((intensity) => (
          <GoalCard
            key={intensity.id}
            label={intensity.label}
            subtitle={intensity.subtitle}
            points={suggestCoopGoal(settingsToActivities(draft.categories), draft.durationDays, intensity.id)}
            selected={draft.coopGoalMode === intensity.id}
            onSelect={() => select(intensity.id)}
          />
        ))}
        {draft.customCoopGoal !== null && (
          <GoalCard
            label="Personalizada"
            subtitle="Valor de vocês • Não muda sozinha"
            points={draft.customCoopGoal}
            selected={draft.coopGoalMode === 'custom'}
            onSelect={() => select('custom')}
          />
        )}
      </div>

      <CustomGoalForm draft={draft} onChange={onChange} error={error} />
    </div>
  )
}
