import { useSearchParams } from 'react-router'
import { startTransition, useEffect, useState } from 'react'
import { ErrorMessage, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useHasWaterActivity, useMyWeightLogs, useWeeklyConsistency } from '@/hooks/useDiary'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getCurrentWeek, getTotalWeeks } from '@/lib/challengeTiming'
import { getErrorMessage } from '@/lib/errors'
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
  const [searchParams, setSearchParams] = useSearchParams()
  const dialogOpen = searchParams.get('peso') === '1'
  function setDialogOpen(open: boolean) {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params)
        if (open) next.set('peso', '1')
        else next.delete('peso')
        return next
      },
      { replace: true },
    )
  }
  const weightLogs = useMyWeightLogs()
  const consistency = useWeeklyConsistency()

  const timing = useChallengeTiming()
  const isOver = timing.today > challenge.end_date
  // Semana corrente, limitada ao fim do desafio (depois de terminar, mostra as últimas).
  const currentWeek = Math.min(getCurrentWeek(challenge, timing.today), getTotalWeeks(challenge))
  const currentLog = weightLogs.data?.find((log) => log.week_number === currentWeek) ?? null
  const showWeight = challenge.weekly_weight_enabled
  const showWater = useHasWaterActivity()
  const chartsReady = useAfterFirstPaint()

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
              {chartsReady ? (
                <WeightChart
                  logs={weightLogs.data ?? []}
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
          {dialogOpen && !isOver && !weightLogs.isLoading && (
            <WeightDialog weekNumber={currentWeek} existingLog={currentLog} onClose={() => setDialogOpen(false)} />
          )}
        </>
      )}

      {consistency.isLoading || !chartsReady ? (
        <ConsistencyChartSkeleton />
      ) : consistency.error ? (
        <ErrorMessage message={getErrorMessage(consistency.error)} />
      ) : (
        <>
          {duel && <TeamsComparisonCard teams={duel.teams} rows={consistency.data ?? []} />}
          <ConsistencyChart rows={consistency.data ?? []} currentWeek={timing.hasStarted ? currentWeek : 1} />
        </>
      )}

      {showWater && (chartsReady ? <HydrationCard /> : <Skeleton className="h-96 rounded-2xl" />)}

      <StatsGrid />
    </div>
  )
}
