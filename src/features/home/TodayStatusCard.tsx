import { CalendarClock } from 'lucide-react'
import { Card, CardTitle, ErrorMessage, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { getChallengeTiming } from '@/lib/challengeTiming'
import { formatDateBR, formatWeekdayShort } from '@/lib/dates'
import { getErrorMessage } from '@/lib/errors'
import { MyTodayRow } from './MyTodayRow'
import { PartnerTodayRow } from './PartnerTodayRow'
import { TodayRow } from './TodayRow'

/** Card "Status de Hoje": quem já treinou e o que falta. */
export function TodayStatusCard() {
  const { challenge } = useChallenge()
  const timing = getChallengeTiming(challenge)
  const today = useTodayStatus()

  function renderContent() {
    if (!timing.hasStarted) {
      return (
        <TodayRow
          icon={<CalendarClock className="size-5 text-primary" aria-hidden />}
          title={`O desafio começa em ${formatDateBR(challenge.start_date)}`}
          subtitle="Os check-ins são liberados a partir desse dia."
        />
      )
    }
    if (today.isLoading) {
      return (
        <>
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </>
      )
    }
    if (today.error) return <ErrorMessage message={getErrorMessage(today.error)} />
    return (
      <>
        {today.partner && <PartnerTodayRow status={today.partner} />}
        <MyTodayRow status={today.me} />
      </>
    )
  }

  return (
    <Card aria-label="Status de Hoje" className="flex flex-col gap-3">
      <header className="flex items-center justify-between gap-2">
        <CardTitle>Status de Hoje</CardTitle>
        <span className="text-label-sm text-on-surface-variant">{formatWeekdayShort(timing.today)}</span>
      </header>
      {renderContent()}
    </Card>
  )
}
