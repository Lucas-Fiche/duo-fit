import { CalendarClock } from 'lucide-react'
import { Card, ErrorMessage, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { formatDateBR, formatWeekdayShort } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
import { PageSection } from '@/components/layout/PageSection'
import { MyTodayRow } from './MyTodayRow'
import { DuoCompleteBanner } from './DuoCompleteBanner'
import { PartnerTodayRow } from './PartnerTodayRow'
import { TodayRow } from './TodayRow'

/** Card "Status de Hoje": quem já treinou e o que falta. */
export function TodayStatusCard() {
  const { challenge } = useChallenge()
  const timing = useChallengeTiming()
  const today = useTodayStatus()

  function renderContent() {
    if (!timing.hasStarted) {
      return (
        <TodayRow
          icon={<CalendarClock className="size-5 text-primary" aria-hidden />}
          iconBg="bg-primary-soft"
          title={`O desafio começa em ${formatDateBR(challenge.start_date)}`}
          subtitle="Os check-ins são liberados a partir desse dia."
          wrap
        />
      )
    }
    if (today.isLoading) {
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )
    }
    if (today.error) return <ErrorMessage message={getErrorMessage(today.error)} />
    return (
      <>
        {/* Duas linhas espelhadas separadas por um fio fino. */}
        <div className="flex flex-col divide-y divide-slate-100">
          {today.partner && <PartnerTodayRow status={today.partner} />}
          <MyTodayRow status={today.me} />
        </div>
        {today.me.trainedToday && today.partner?.trainedToday && <DuoCompleteBanner />}
      </>
    )
  }

  return (
    <PageSection title="Status de Hoje" aside={formatWeekdayShort(timing.today)}>
      <Card className="flex flex-col">{renderContent()}</Card>
    </PageSection>
  )
}
