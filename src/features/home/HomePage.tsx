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
        eyebrow="Painel do casal"
        title={challenge.name}
        action={
          // Texto simples (sem pílula): a tela já tem cor de sobra no placar.
          <span className="inline-flex items-center gap-1.5 font-display text-label-lg font-extrabold text-on-surface-variant">
            <CalendarDays className="size-4 text-primary" aria-hidden />
            {getTimingLabel(timing)}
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
