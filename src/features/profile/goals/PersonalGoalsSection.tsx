import { Droplet, Scale } from 'lucide-react'
import { PageSection } from '@/components/layout/PageSection'
import { Button, QueryError, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useWeekWeight } from '@/features/weight/useWeekWeight'
import { WeightSheet } from '@/features/weight/WeightSheet'
import { useHasWaterActivity, useMyWaterGoal } from '@/hooks/useEvolution'
import { useUrlFlag } from '@/hooks/useUrlFlag'
import { GoalMeasuresCard } from './GoalMeasuresCard'

/**
 * "Metas pessoais" do Perfil & Ajustes. O que falta preencher é um botão; o que
 * já tem valor vai para um card só. A meta de água vem do peso (peso × 35 ml),
 * então os dois botões abrem a mesma pesagem, aqui mesmo no Perfil (?peso=1 na URL).
 */
export function PersonalGoalsSection() {
  const { challenge } = useChallenge()
  const hasWater = useHasWaterActivity()
  const { goalMl } = useMyWaterGoal()
  const { logs, weekNumber, currentLog, previousLog, isOver } = useWeekWeight()
  const [weightOpen, setWeightOpen] = useUrlFlag('peso')
  const showWeight = challenge.weekly_weight_enabled && !isOver

  if (!hasWater && !showWeight) return null

  const openWeight = () => setWeightOpen(true)

  function content() {
    // Sem pesagem semanal não há o que esperar: a meta de água é a padrão.
    if (challenge.weekly_weight_enabled && !logs.data) {
      return logs.error ? <QueryError query={logs} /> : <Skeleton className="h-28 rounded-2xl" />
    }

    const lastLog = currentLog ?? previousLog
    // Primeira pesagem ainda por fazer: nada para mostrar, só os botões.
    const isFirstTime = showWeight && !lastLog
    return (
      <>
        {!isFirstTime && (
          <GoalMeasuresCard
            waterGoalMl={hasWater ? goalMl : null}
            weightLog={showWeight ? lastLog : null}
            onEditWeight={currentLog ? openWeight : undefined}
          />
        )}
        {isFirstTime && hasWater && (
          <Button variant="water" fullWidth onClick={openWeight}>
            <Droplet className="size-5" aria-hidden /> Definir meta de água
          </Button>
        )}
        {showWeight && !currentLog && (
          <Button fullWidth onClick={openWeight}>
            <Scale className="size-5" aria-hidden /> Registrar peso{lastLog && ` da semana ${weekNumber}`}
          </Button>
        )}
      </>
    )
  }

  return (
    <PageSection title="Metas pessoais">
      <div className="flex flex-col gap-3">{content()}</div>
      {weightOpen && showWeight && logs.data && <WeightSheet onClose={() => setWeightOpen(false)} />}
    </PageSection>
  )
}
