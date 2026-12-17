import { useState } from 'react'
import type { Activity } from '@/types/domain'
import { isWorkoutCategory, type CheckInChoice, type MyDay } from '../selection'
import { useFrequentModalities } from '../useFrequentModalities'
import { CategoryPicker } from './CategoryPicker'
import { FrequentShortcuts } from './FrequentShortcuts'
import { HabitPicker } from './HabitPicker'
import { ModalitySheet } from './ModalitySheet'

type Props = {
  activities: Activity[]
  day: MyDay
  choice: CheckInChoice | null
  disabled?: boolean
  onChoose: (choice: CheckInChoice) => void
}

/**
 * "Escolha a atividade" do Novo Check-in, em 3 blocos:
 *   1. Mais frequentes (1 toque);
 *   2. Hábitos Diários (Água e Dieta);
 *   3. Categorias de Treino (abre as modalidades da categoria).
 */
export function ActivitySelector({ activities, day, choice, disabled, onChoose }: Props) {
  const shortcuts = useFrequentModalities()
  // Categoria com o seletor de modalidades aberto.
  const [openCategory, setOpenCategory] = useState<Activity | null>(null)

  const sorted = [...activities].sort((a, b) => a.position - b.position)
  const habits = sorted.filter((activity) => !activity.counts_as_workout)
  const workouts = sorted.filter((activity) => activity.counts_as_workout)

  function pickWorkout(activity: Activity) {
    // Atividade antiga (sem modalidades): escolhida direto, como antes.
    if (isWorkoutCategory(activity)) setOpenCategory(activity)
    else onChoose({ activity, modality: null })
  }

  return (
    <section aria-labelledby="activity-picker-title" className="flex flex-col gap-4">
      <h2 id="activity-picker-title" className="px-1 font-display text-headline-md tracking-tight text-on-surface">
        Escolha a atividade
      </h2>

      <FrequentShortcuts shortcuts={shortcuts} selected={choice} day={day} disabled={disabled} onSelect={onChoose} />
      <HabitPicker
        habits={habits}
        selectedId={choice?.activity.id ?? null}
        day={day}
        disabled={disabled}
        onSelect={(activity) => onChoose({ activity, modality: null })}
      />
      <CategoryPicker categories={workouts} selected={choice} day={day} disabled={disabled} onPick={pickWorkout} />

      {openCategory && (
        <ModalitySheet
          activity={openCategory}
          day={day}
          onSelect={(modality) => {
            onChoose({ activity: openCategory, modality })
            setOpenCategory(null)
          }}
          onClose={() => setOpenCategory(null)}
        />
      )}
    </section>
  )
}
