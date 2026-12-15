import { Users } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { ActivityIcon, Card } from '@/components/ui'
import { formatNumber, formatPoints, PROOF_LABELS } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { Activity } from '@/types/domain'
import { CatalogRow } from './CatalogRow'

/** "1x por dia • Foto na hora • Conta como treino" */
function describeActivity(activity: Activity): string {
  // Meta de Água: pontua ao bater 100% da meta pessoal; foto opcional.
  const parts = activity.is_water
    ? ['1x por dia', '100% da meta de cada um', 'Foto opcional']
    : ['1x por dia', PROOF_LABELS[activity.proof]]
  if (activity.counts_as_workout) parts.push('Conta como treino')
  return parts.join(' • ')
}

/** "Catálogo de Pontos": atividades do desafio + bônus de Treino Junto. */
export function PointsCatalogCard() {
  const { challenge } = useChallenge()
  const activities = [...challenge.activities].sort((a, b) => a.position - b.position)
  const bonus = challenge.together_bonus_pts

  return (
    <PageSection title="Catálogo de Pontos">
      <Card>
        <ul className="flex flex-col divide-y-2 divide-stroke">
          {activities.map((activity) => (
            <CatalogRow
              key={activity.id}
              icon={<ActivityIcon icon={activity.icon} className="size-5" />}
              iconClass="bg-primary-soft text-primary"
              name={activity.name}
              details={describeActivity(activity)}
              points={formatPoints(Number(activity.points))}
              pointsClass="text-primary"
            />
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
        Os pontos das atividades valem para o placar competitivo e para a meta do casal.
        {bonus > 0 && ' O bônus de Treino Junto vale só para a meta do casal.'}
      </p>
    </PageSection>
  )
}
