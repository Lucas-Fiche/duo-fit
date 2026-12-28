import { useState } from 'react'
import {
  DAILY_HABITS,
  WORKOUT_CATEGORIES,
  type CategoryKey,
  type CategorySetting,
  type CategorySettings,
  type HabitKey,
  type WorkoutCategory,
} from '@/constants/activityCatalog'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { SetupSection } from '../SetupSection'
import type { CategoryTone } from '@/lib/categoryTone'
import type { ChallengeMode } from '@/types/domain'
import { CategoryModalitiesSheet } from './CategoryModalitiesSheet'
import { CategoryPointsCard } from './CategoryPointsCard'

type Props = {
  mode: ChallengeMode
  settings: CategorySettings
  onChange: (key: CategoryKey, setting: CategorySetting) => void
}

/** Água com o azul da Meta de Hidratação; Dieta em verde. */
const HABIT_TONE: Record<HabitKey, CategoryTone> = { agua: 'water', dieta: 'diet' }

/** Subtítulo de cada bloco (fora do card branco de cada item). */
function BlockTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <h3 className="font-display text-title-md tracking-tight text-on-surface">{title}</h3>
      <p className="text-body-sm text-on-surface-variant">{description}</p>
    </div>
  )
}

/**
 * Etapa 3 do Setup: categorias de treino (coral) e hábitos diários (Água e
 * Dieta). Os pontos só podem ser definidos aqui: depois de criado, o desafio
 * não muda mais as regras.
 */
export function CategoryPointsSection({ mode, settings, onChange }: Props) {
  const [viewing, setViewing] = useState<WorkoutCategory | null>(null)
  const noWorkout = WORKOUT_CATEGORIES.every((category) => !settings[category.key].enabled)

  return (
    <SetupSection step={3} title="Definir pontos das categorias">
      <BlockTitle
        title="Categorias de Treino"
        description={`Todas as modalidades das categorias ativas ficam disponíveis no check-in. No ${CHALLENGE_MODES[mode].scoreboard}, cada categoria pontua 1x por dia${mode === 'couple' ? '; treinos extras na mesma categoria somam para a Meta do Casal' : ''}.`}
      />
      <ul className="flex flex-col gap-2.5">
        {WORKOUT_CATEGORIES.map((category) => (
          <CategoryPointsCard
            key={category.key}
            name={category.name}
            icon={category.icon}
            tone="coral"
            setting={settings[category.key]}
            onChange={(setting) => onChange(category.key, setting)}
            onShowModalities={() => setViewing(category)}
          />
        ))}
      </ul>
      {noWorkout && (
        <p role="status" className="text-body-sm font-bold text-error">
          Ative ao menos uma categoria de treino.
        </p>
      )}

      <hr className="border-t-2 border-stroke" />

      <BlockTitle title="Hábitos Diários" description="Valem 1x por dia por pessoa. Desative se não quiserem usar." />
      <ul className="flex flex-col gap-2.5">
        {DAILY_HABITS.map((habit) => (
          <CategoryPointsCard
            key={habit.key}
            name={habit.name}
            icon={habit.icon}
            subtitle={habit.subtitle}
            tone={HABIT_TONE[habit.key]}
            setting={settings[habit.key]}
            onChange={(setting) => onChange(habit.key, setting)}
          />
        ))}
      </ul>

      {viewing && <CategoryModalitiesSheet category={viewing} onClose={() => setViewing(null)} />}
    </SetupSection>
  )
}
