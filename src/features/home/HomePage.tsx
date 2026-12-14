import { CalendarDays } from 'lucide-react'
import { FlashMessage } from '@/components/layout/FlashMessage'
import { PageHeader } from '@/components/layout/PageHeader'
import { useChallenge } from '@/contexts/ChallengeContext'
import { getChallengeTiming, getTimingLabel } from '@/lib/challengeTiming'
import { CoopGoalCard } from './CoopGoalCard'
import { LastDayBanner } from './LastDayBanner'
import { NudgeBanner } from './NudgeBanner'
import { ScoreboardCard } from './ScoreboardCard'
import { TodayStatusCard } from './TodayStatusCard'

/** Home — Painel do desafio (print 1). */
export function HomePage() {
  const { challenge } = useChallenge()
  const timing = getChallengeTiming(challenge)

  return (
    <>
      <PageHeader
        eyebrow="Painel do casal"
        title={challenge.name}
        action={
          <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-label-sm shadow-card">
            <CalendarDays className="size-3.5 text-primary" aria-hidden />
            {getTimingLabel(timing)}
          </span>
        }
      />
      <main className="flex flex-col gap-4 px-4">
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
