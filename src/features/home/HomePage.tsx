import { CalendarDays, Users, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { PageHeader } from '@/components/layout/PageHeader'
import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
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

  return (
    <>
      <PageHeader
        title={challenge.name}
        subtitle={
          // Pílulas discretas logo abaixo do título: com nome longo (2 linhas),
          // o tempo não fica solto no meio da direita.
          <span className="flex flex-wrap gap-2">
            {duel && <HeaderPill icon={Users}>{CHALLENGE_MODES.teams.label}</HeaderPill>}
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

function HeaderPill({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-stroke bg-surface-container-lowest px-2.5 py-1 font-display text-label-lg font-extrabold text-on-surface-variant">
      <Icon className="size-4 text-primary" aria-hidden />
      <span className="tabular">{children}</span>
    </span>
  )
}
