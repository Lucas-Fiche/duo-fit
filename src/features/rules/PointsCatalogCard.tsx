import { Users } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { ActivityIcon, Card } from '@/components/ui'
import { PROOF_LABELS } from '@/constants/activities'
import { categoryExamples, findWorkoutCategory } from '@/constants/activityCatalog'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatGain } from '@/lib/format'
import type { Activity, ChallengeMode } from '@/types/domain'
import { CatalogRow } from './CatalogRow'

/**
 * Só o que é próprio de cada linha ("1x por dia" vale para todas e fica no título):
 *   categoria de treino → "Musculação, Crossfit..."
 *   Meta de Água        → "Ao bater a sua meta"
 *   atividade antiga    → "Foto na hora"
 */
function describeActivity(activity: Activity): string {
  const category = findWorkoutCategory(activity.category_key)
  if (category) return categoryExamples(category, 2)
  return activity.is_water ? 'Ao bater a sua meta' : PROOF_LABELS[activity.proof]
}

/** Linha de uma categoria ou hábito, na cor do tipo (coral, azul ou roxo). */
function ActivityRow({ activity }: { activity: Activity }) {
  const tone = CATEGORY_TONE[activityTone(activity)]
  return (
    <CatalogRow
      icon={<ActivityIcon icon={activity.icon} className="size-5" />}
      iconClass={tone.icon}
      name={activity.name}
      details={describeActivity(activity)}
      points={formatGain(Number(activity.points))}
      pointsClass={tone.text}
    />
  )
}

/** O que acontece ao repetir a categoria no dia e para onde vai o bônus. */
function explainScoring(mode: ChallengeMode, hasCategories: boolean, hasBonus: boolean): string {
  if (mode === 'teams') return 'O placar soma os pontos do casal. Repetir a categoria no mesmo dia não pontua.'
  if (!hasCategories) {
    const base = 'Os pontos valem para o Placar Competitivo e para a Meta do Casal.'
    return hasBonus ? `${base} O bônus, só para a Meta.` : base
  }
  const extras = 'Repetir a categoria no mesmo dia soma só para a Meta do Casal'
  return hasBonus ? `${extras}, assim como o bônus.` : `${extras}.`
}

/**
 * Pontos do desafio: categorias de treino, hábitos diários e bônus de
 * Treino Junto. Só leitura: os pontos são definidos ao criar o desafio.
 */
export function PointsCatalogCard() {
  const { challenge } = useChallenge()
  const activities = [...challenge.activities].sort((a, b) => a.position - b.position)
  const workouts = activities.filter((activity) => activity.counts_as_workout)
  const habits = activities.filter((activity) => !activity.counts_as_workout)
  const hasCategories = activities.some((activity) => activity.category_key)
  const bonus = challenge.together_bonus_pts

  return (
    <PageSection title="Pontos do Desafio" aside="1x por dia">
      <Card>
        <ul className="flex flex-col divide-y-2 divide-stroke">
          {[...workouts, ...habits].map((activity) => (
            <ActivityRow key={activity.id} activity={activity} />
          ))}
          {bonus > 0 && (
            <CatalogRow
              icon={<Users className="size-5" aria-hidden />}
              iconClass="bg-tertiary-container text-tertiary"
              name="Bônus Treino Junto"
              details="Para o casal, ao treinar juntos"
              points={formatGain(bonus)}
              pointsClass="text-tertiary"
            />
          )}
        </ul>
      </Card>
      <p className="px-1 text-body-sm text-on-surface-variant">
        {hasCategories && 'Treino pede foto na hora. '}
        {explainScoring(challenge.mode, hasCategories, bonus > 0)}
      </p>
    </PageSection>
  )
}
