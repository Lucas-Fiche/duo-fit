import { useState } from 'react'
import { ErrorMessage } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useHasWaterActivity, useMyWeightLogs, useWeeklyConsistency } from '@/hooks/useDiary'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getCurrentWeek, getTotalWeeks } from '@/lib/challengeTiming'
import { getErrorMessage } from '@/lib/errors'
import { ConsistencyChart } from './ConsistencyChart'
import { HydrationCard } from './HydrationCard'
import { ConsistencyChartSkeleton, WeightBannerSkeleton, WeightChartSkeleton } from './EvolutionSkeletons'
import { StatsGrid } from './StatsGrid'
import { useHiddenWeight } from './useHiddenWeight'
import { WeightBanner } from './WeightBanner'
import { WeightChart } from './WeightChart'
import { WeightDialog } from './WeightDialog'

/**
 * Aba "Evolução" do Diário. Carregada sob demanda (React.lazy) porque
 * traz a biblioteca de gráficos, que é pesada.
 */
export default function EvolutionTab() {
  const { challenge, me } = useChallenge()
  const [hideValues, toggleHide] = useHiddenWeight()
  const [dialogOpen, setDialogOpen] = useState(false)
  const weightLogs = useMyWeightLogs()
  const consistency = useWeeklyConsistency()

  const timing = useChallengeTiming()
  const isOver = timing.today > challenge.end_date
  // Semana corrente, limitada ao fim do desafio (depois de terminar, mostra as últimas).
  const currentWeek = Math.min(getCurrentWeek(challenge, timing.today), getTotalWeeks(challenge))
  const currentLog = weightLogs.data?.find((log) => log.week_number === currentWeek) ?? null
  const showWeight = challenge.weekly_weight_enabled
  const showWater = useHasWaterActivity()

  return (
    <div className="flex flex-col gap-7">
      {showWeight && (
        <>
          {weightLogs.isLoading ? (
            <>
              {!isOver && <WeightBannerSkeleton />}
              <WeightChartSkeleton />
            </>
          ) : weightLogs.error ? (
            <ErrorMessage message={getErrorMessage(weightLogs.error)} />
          ) : (
            <>
              {!isOver && (
                <WeightBanner
                  weekNumber={currentWeek}
                  currentLog={currentLog}
                  hideValues={hideValues}
                  onOpen={() => setDialogOpen(true)}
                />
              )}
              <WeightChart logs={weightLogs.data ?? []} color={me.color} hideValues={hideValues} onToggleHide={toggleHide} />
            </>
          )}
          {dialogOpen && (
            <WeightDialog weekNumber={currentWeek} existingLog={currentLog} onClose={() => setDialogOpen(false)} />
          )}
        </>
      )}

      {consistency.isLoading ? (
        <ConsistencyChartSkeleton />
      ) : consistency.error ? (
        <ErrorMessage message={getErrorMessage(consistency.error)} />
      ) : (
        <ConsistencyChart rows={consistency.data ?? []} currentWeek={timing.hasStarted ? currentWeek : 1} />
      )}

      {showWater && <HydrationCard />}

      <StatsGrid />
    </div>
  )
}
