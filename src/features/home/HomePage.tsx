import { CalendarDays } from 'lucide-react'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { getTimingLabel } from '@/lib/challengeTiming'
import { CoopGoalCard } from './CoopGoalCard'
import { LastDayBanner } from './LastDayBanner'
import { NudgeBanner } from './NudgeBanner'
import { ScoreboardCard } from './ScoreboardCard'
import { TodayStatusCard } from './TodayStatusCard'

/** Home — Painel do desafio. */
export function HomePage() {
  const { challenge } = useChallenge()
  const timing = useChallengeTiming()

  return (
    <>
      <PageHeader
        title={challenge.name}
        subtitle={
          // Pílula discreta logo abaixo do título: com nome longo (2 linhas),
          // o tempo não fica solto no meio da direita.
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-stroke bg-surface-container-lowest px-2.5 py-1 font-display text-label-lg font-extrabold text-on-surface-variant">
            <CalendarDays className="size-4 text-primary" aria-hidden />
            <span className="tabular">{getTimingLabel(timing)}</span>
          </span>
        }
      />
      <main className="flex flex-col gap-7 px-4 pt-1">
        <FlashMessage />
        <LastDayBanner />
        <NudgeBanner />
        <ScoreboardCard />
        <CoopGoalCard />
        <TodayStatusCard />
      </main>
    </>
  )
}
