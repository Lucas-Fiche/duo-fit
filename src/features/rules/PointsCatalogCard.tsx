import { Users } from 'lucide-react'
import { ActivityIcon, Card, CardTitle } from '@/components/ui'
import { formatNumber, formatPoints, PROOF_LABELS } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { Activity } from '@/types/domain'
import { CatalogRow } from './CatalogRow'

/** "1x por dia • Foto na hora • Conta como treino" */
function describeActivity(activity: Activity): string {
  const parts = ['1x por dia', PROOF_LABELS[activity.proof]]
  if (activity.counts_as_workout) parts.push('Conta como treino')
  return parts.join(' • ')
}

/** "Catálogo de Pontos": atividades do desafio + bônus de Treino Junto. */
export function PointsCatalogCard() {
  const { challenge } = useChallenge()
  const activities = [...challenge.activities].sort((a, b) => a.position - b.position)
  const bonus = challenge.together_bonus_pts

  return (
    <Card aria-label="Catálogo de Pontos" className="flex flex-col gap-3">
      <CardTitle>Catálogo de Pontos</CardTitle>
      <ul className="flex flex-col divide-y divide-outline-variant">
        {activities.map((activity) => (
          <CatalogRow
            key={activity.id}
            icon={<ActivityIcon icon={activity.icon} className="size-5 text-primary" />}
            name={activity.name}
            details={describeActivity(activity)}
            points={formatPoints(Number(activity.points))}
          />
        ))}
        {bonus > 0 && (
          <CatalogRow
            icon={<Users className="size-5 text-tertiary" aria-hidden />}
            name="Bônus Treino Junto"
            details="1x por dia para o casal • Marque no check-in de treino"
            points={`+${formatNumber(bonus)} pts coop`}
          />
        )}
      </ul>
      <p className="text-body-sm text-on-surface-variant">
        Os pontos das atividades valem para o placar competitivo e para a meta do casal.
        {bonus > 0 && ' O bônus de Treino Junto vale só para a meta do casal.'}
      </p>
    </Card>
  )
}
