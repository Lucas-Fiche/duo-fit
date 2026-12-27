import { Users } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { ActivityIcon, Card } from '@/components/ui'
import { PROOF_LABELS } from '@/constants/activities'
import { categoryExamples, findWorkoutCategory } from '@/constants/activityCatalog'
import { activityTone, CATEGORY_TONE } from '@/lib/categoryTone'
import { useChallenge } from '@/contexts/ChallengeContext'
import { formatNumber, formatPoints } from '@/lib/format'
import type { Activity, ChallengeMode } from '@/types/domain'
import { CatalogRow } from './CatalogRow'

/**
 * Regras de cada linha:
 *   categoria de treino → "Musculação, Crossfit, Funcional... • 1x por dia no placar • Foto na hora"
 *   Meta de Água        → "1x por dia • 100% da meta de cada um • Sem foto"
 *   atividade antiga    → "1x por dia • Foto na hora • Conta como treino"
 */
function describeActivity(activity: Activity): string {
  const category = findWorkoutCategory(activity.category_key)
  if (category) return [categoryExamples(category), '1x por dia no placar', PROOF_LABELS[activity.proof]].join(' • ')
  if (activity.is_water) return ['1x por dia', '100% da meta de cada um', 'Sem foto'].join(' • ')
  const parts = ['1x por dia', PROOF_LABELS[activity.proof]]
  if (activity.counts_as_workout && !activity.category_key) parts.push('Conta como treino')
  return parts.join(' • ')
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
      points={formatPoints(Number(activity.points))}
      pointsClass={tone.text}
    />
  )
}

/** Para onde vão os pontos, em uma ou duas frases. */
function explainScoring(mode: ChallengeMode, hasCategories: boolean, hasBonus: boolean): string {
  if (mode === 'teams') {
    const base =
      'O placar do casal é a soma dos dois. Cada categoria pontua 1x por dia por pessoa: treinos extras na mesma categoria aparecem no Diário, mas não somam pontos.'
    return hasBonus ? `${base} O bônus de Treino Junto entra na soma do casal.` : base
  }
  const base = hasCategories
    ? 'No Placar Competitivo, cada categoria pontua 1x por dia por pessoa. Treinos extras na mesma categoria (outra modalidade) somam para a Meta do Casal.'
    : 'Os pontos das atividades valem para o placar competitivo e para a meta do casal.'
  return hasBonus ? `${base} O bônus de Treino Junto vale só para a meta do casal.` : base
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
    <PageSection title="Pontos do Desafio">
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
              details="1x por dia para o casal • Marque no check-in de treino"
              points={`+${formatNumber(bonus)} pts`}
              pointsClass="text-tertiary"
            />
          )}
        </ul>
      </Card>
      <p className="px-1 text-body-sm text-on-surface-variant">
        {explainScoring(challenge.mode, hasCategories, bonus > 0)} Os pontos não mudam depois que o desafio é criado.
      </p>
    </PageSection>
  )
}
