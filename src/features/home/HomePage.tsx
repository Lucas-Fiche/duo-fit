import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { Navigate } from 'react-router'
import { ChallengeSwitcher } from '@/components/challenge/ChallengeSwitcher'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { HeaderPill } from '@/components/layout/HeaderPill'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useUnseenResult } from '@/hooks/useChallengeResult'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { cn } from '@/lib/cn'
import { getTimingLabel } from '@/lib/challengeTiming'
import { CoopGoalCard } from './CoopGoalCard'
import { DuelPrizeCard } from './duel/DuelPrizeCard'
import { DuelScoreCard } from './duel/DuelScoreCard'
import { LastDayBanner } from './LastDayBanner'
import { NudgeBanner } from './NudgeBanner'
import { ScoreboardCard } from './ScoreboardCard'
import { TodayStatusCard } from './today/TodayStatusCard'
import { useWeeklyWeightPrompt } from './useWeeklyWeightPrompt'
import { WeeklyWeightSheet } from './WeeklyWeightSheet'
import { WeightFab } from './WeightFab'

/** Home — Painel do desafio. */
export function HomePage() {
  const { challenge, duel } = useChallenge()
  const timing = useChallengeTiming()
  const weightPrompt = useWeeklyWeightPrompt()
  const [weightOpen, setWeightOpen] = useState(false)
  const unseenResult = useUnseenResult()

  // O outro desafio acabou e a pessoa ainda não viu quem venceu: mostra antes de tudo, como no Lobby.
  if (unseenResult.data) return <Navigate to={`/resultado/${unseenResult.data}`} replace />

  return (
    <>
      <PageHeader
        title={challenge.name}
        subtitle={
          // Pílulas discretas logo abaixo do título: com nome longo (2 linhas),
          // o tempo não fica solto no meio da direita.
          <span className="flex flex-wrap gap-2">
            <ChallengeSwitcher />
            <HeaderPill icon={CalendarDays}>{getTimingLabel(timing)}</HeaderPill>
          </span>
        }
      />
      {/* Com o botão de peso, pb-20 deixa os botões do Status de Hoje rolarem para cima dele. */}
      <main className={cn('flex flex-col gap-7 px-4 pt-1', weightPrompt.visible && 'pb-20')}>
        <FlashMessage />
        <LastDayBanner />
        <NudgeBanner />
        {duel ? (
          <>
            <DuelScoreCard />
            <DuelPrizeCard />
          </>
        ) : (
          <>
            <ScoreboardCard />
            {challenge.coop_goal_pts !== null && <CoopGoalCard goalPts={challenge.coop_goal_pts} />}
          </>
        )}
        <TodayStatusCard />
      </main>
      {weightPrompt.visible && <WeightFab onOpen={() => setWeightOpen(true)} />}
      {weightOpen && (
        <WeeklyWeightSheet
          onClose={() => setWeightOpen(false)}
          onIgnore={() => {
            weightPrompt.ignoreThisWeek()
            setWeightOpen(false)
          }}
        />
      )}
    </>
  )
}
