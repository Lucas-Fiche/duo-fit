import { PageSection } from '@/components/layout/PageSection'
import { QueryError, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useWeekWeight } from '@/features/weight/useWeekWeight'
import { WeightSheet } from '@/features/weight/WeightSheet'
import { useHasWaterActivity } from '@/hooks/useEvolution'
import { useUrlFlag } from '@/hooks/useUrlFlag'
import { WaterGoalCard } from './WaterGoalCard'
import { WeeklyWeightCard } from './WeeklyWeightCard'

/**
 * "Metas pessoais" do Perfil & Ajustes: um card para a água (se o desafio tem
 * a atividade) e outro para o peso (se tem pesagem semanal e não acabou). Os
 * dois abrem o mesmo modal, aqui mesmo no Perfil (?peso=1 na URL).
 */
export function PersonalGoalsSection() {
  const { challenge } = useChallenge()
  const hasWater = useHasWaterActivity()
  const { logs, isOver } = useWeekWeight()
  const [weightOpen, setWeightOpen] = useUrlFlag('peso')
  const showWeight = challenge.weekly_weight_enabled && !isOver
  // Sem pesagem semanal não há o que esperar: a meta de água é a padrão.
  const isReady = !challenge.weekly_weight_enabled || Boolean(logs.data)

  if (!hasWater && !showWeight) return null

  const openWeight = () => setWeightOpen(true)

  function content() {
    if (!isReady) {
      if (logs.error) return <QueryError query={logs} />
      return (
        <>
          {hasWater && <Skeleton className="h-48 rounded-2xl" />}
          {showWeight && <Skeleton className="h-60 rounded-2xl" />}
        </>
      )
    }
    return (
      <>
        {hasWater && <WaterGoalCard onRegister={openWeight} />}
        {showWeight && <WeeklyWeightCard onRegister={openWeight} />}
      </>
    )
  }

  return (
    <PageSection title="Metas pessoais">
      <div className="flex flex-col gap-4">{content()}</div>
      {weightOpen && showWeight && logs.data && <WeightSheet onClose={() => setWeightOpen(false)} />}
    </PageSection>
  )
}
