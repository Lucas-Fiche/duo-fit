import { CircleCheck, Flame, Users, type LucideIcon } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { Card } from '@/components/ui'
import { findModalityIcon } from '@/constants/activityCatalog'
import { getActivityIcon } from '@/constants/activities'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeStats } from '@/hooks/useDiary'
import { cn } from '@/lib/cn'
import { StatsTilesSkeleton } from './EvolutionSkeletons'

type StatTileProps = { icon: LucideIcon; iconClass: string; value: string; label: string }

function StatTile({ icon: Icon, iconClass, value, label }: StatTileProps) {
  return (
    <Card className="flex flex-col gap-2 p-3.5">
      <span className={cn('flex size-9 items-center justify-center rounded-full', iconClass)}>
        <Icon className="size-[18px]" aria-hidden />
      </span>
      <span className="tabular truncate font-display text-[22px] leading-[26px] font-extrabold tracking-tight text-on-surface">
        {value}
      </span>
      <span className="text-body-sm text-on-surface-variant">{label}</span>
    </Card>
  )
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** Grid 2x2 "Estatísticas do Casal". */
export function StatsGrid() {
  const { challenge } = useChallenge()
  const { data: stats, isLoading } = useChallengeStats()

  // A favorita é uma modalidade ("Musculação") ou uma atividade/hábito do desafio ("Dieta 100%").
  const favoriteName = stats?.favoriteActivity ?? ''
  const favoriteIcon =
    challenge.activities.find((activity) => activity.name === favoriteName)?.icon ??
    findModalityIcon(favoriteName) ??
    ''

  return (
    <PageSection title="Estatísticas do Casal">
      {isLoading || !stats ? (
        <StatsTilesSkeleton />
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
            icon={getActivityIcon(favoriteIcon)}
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
    </PageSection>
  )
}
