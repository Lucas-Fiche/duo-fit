import { CircleCheck, Flame, Users, type LucideIcon } from 'lucide-react'
import { Card, CardTitle, Skeleton } from '@/components/ui'
import { getActivityIcon } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeStats } from '@/hooks/useDiary'
import { cn } from '@/lib/cn'

type StatTileProps = { icon: LucideIcon; iconClass: string; value: string; label: string }

function StatTile({ icon: Icon, iconClass, value, label }: StatTileProps) {
  return (
    <div className="flex flex-col gap-2 rounded-md bg-surface-container-low p-3">
      <span className={cn('flex size-8 items-center justify-center rounded-full', iconClass)}>
        <Icon className="size-4" aria-hidden />
      </span>
      <span className="tabular truncate font-display text-title-md text-on-surface">{value}</span>
      <span className="text-label-sm text-on-surface-variant">{label}</span>
    </div>
  )
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Grid 2x2 "Estatísticas do Casal". */
export function StatsGrid() {
  const { challenge } = useChallenge()
  const { data: stats, isLoading } = useChallengeStats()

  const favorite = challenge.activities.find((activity) => activity.name === stats?.favoriteActivity)

  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Estatísticas do Casal</CardTitle>
      {isLoading || !stats ? (
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <StatTile
            icon={Users}
            iconClass="bg-tertiary-container text-tertiary"
            value={plural(stats.togetherWorkouts, 'treino', 'treinos')}
            label="Total de Treinos Juntos"
          />
          <StatTile
            icon={Flame}
            iconClass="bg-primary-soft text-primary"
            value={plural(stats.bestStreak, 'dia', 'dias')}
            label="Maior Sequência"
          />
          <StatTile
            icon={getActivityIcon(favorite?.icon ?? '')}
            iconClass="bg-secondary-soft text-secondary"
            value={stats.favoriteActivity ?? '—'}
            label="Atividade Favorita"
          />
          <StatTile
            icon={CircleCheck}
            iconClass="bg-success-container text-success"
            value={plural(stats.totalCheckIns, 'check-in', 'check-ins')}
            label="Total de Check-ins"
          />
        </div>
      )}
    </Card>
  )
}
