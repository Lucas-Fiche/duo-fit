import { startTransition, useEffect, useState } from 'react'
import { QueryError, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useHasWaterActivity, useMyWeightLogs, useWeeklyConsistency } from '@/hooks/useEvolution'
import { useUrlFlag } from '@/hooks/useUrlFlag'
import { getCurrentWeek } from '@/lib/challengeTiming'
import { ConsistencyChart } from './ConsistencyChart'
import { HydrationCard } from './HydrationCard'
import { ConsistencyChartSkeleton, WeightBannerSkeleton, WeightChartSkeleton } from './EvolutionSkeletons'
import { StatsGrid } from './StatsGrid'
import { TeamsComparisonCard } from './TeamsComparisonCard'
import { useHiddenWeight } from './useHiddenWeight'
import { WeightBanner } from './WeightBanner'
import { WeightChart } from './WeightChart'
import { WeightDialog } from './WeightDialog'

/**
 * Os gráficos são a parte mais cara de desenhar: entram logo depois do 1º
 * quadro (e com prioridade baixa). Assim a aba responde ao toque na hora,
 * com os cards e os esqueletos, e os gráficos chegam em seguida.
 */
function useAfterFirstPaint() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => startTransition(() => setReady(true)))
    return () => cancelAnimationFrame(frame)
  }, [])
  return ready
}

/**
 * Aba "Evolução" do Diário. Carregada sob demanda (React.lazy) porque
 * traz a biblioteca de gráficos, que é pesada.
 */
export default function EvolutionTab() {
  const { challenge, me, duel } = useChallenge()
  const [hideValues, toggleHide] = useHiddenWeight()
  // Pesagem aberta fica na URL (?peso=1): o Perfil e o check-in de água abrem direto nela.
  const [dialogOpen, setDialogOpen] = useUrlFlag('peso')
  const weightLogs = useMyWeightLogs()
  const consistency = useWeeklyConsistency()

  const timing = useChallengeTiming()
  const isOver = timing.hasEnded
  const currentWeek = getCurrentWeek(challenge, timing.today)
  const currentLog = weightLogs.data?.find((log) => log.week_number === currentWeek) ?? null
  const showWeight = challenge.weekly_weight_enabled
  const showWater = useHasWaterActivity()
  const chartsReady = useAfterFirstPaint()

  return (
    <div className="flex flex-col gap-7">
      {showWeight && (
        <>
          {!weightLogs.data ? (
            weightLogs.error ? (
              <QueryError query={weightLogs} />
            ) : (
              <>
                {!isOver && <WeightBannerSkeleton />}
                <WeightChartSkeleton />
              </>
            )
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
              {chartsReady ? (
                <WeightChart
                  logs={weightLogs.data}
                  color={me.color}
                  hideValues={hideValues}
                  onToggleHide={toggleHide}
                />
              ) : (
                <WeightChartSkeleton />
              )}
            </>
          )}
          {/* Só abre com as pesagens carregadas: a folha usa o peso da semana como valor inicial. */}
          {dialogOpen && !isOver && weightLogs.data && (
            <WeightDialog weekNumber={currentWeek} existingLog={currentLog} onClose={() => setDialogOpen(false)} />
          )}
        </>
      )}

      {!consistency.data && consistency.error ? (
        <QueryError query={consistency} />
      ) : !consistency.data || !chartsReady ? (
        <ConsistencyChartSkeleton />
      ) : (
        <>
          {duel && <TeamsComparisonCard teams={duel.teams} rows={consistency.data} />}
          <ConsistencyChart rows={consistency.data} currentWeek={timing.hasStarted ? currentWeek : 1} />
        </>
      )}

      {showWater && (chartsReady ? <HydrationCard /> : <Skeleton className="h-96 rounded-2xl" />)}

      <StatsGrid />
    </div>
  )
}
