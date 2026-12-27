import { CalendarClock } from 'lucide-react'
import type { ReactNode } from 'react'
import { TeamBadge } from '@/components/duel/TeamBadge'
import { Card, QueryError, Skeleton } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useTodayStatus } from '@/hooks/useTodayStatus'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { formatDateBR, formatWeekdayShort } from '@/lib/dates'
import { PageSection } from '@/components/layout/PageSection'
import { MyTodayRow } from './MyTodayRow'
import { DuoCompleteBanner } from './DuoCompleteBanner'
import { PartnerTodayRow } from './PartnerTodayRow'
import { PersonTodayRow } from './PersonTodayRow'
import { TodayRow } from './TodayRow'

/** Card "Status de Hoje": quem já treinou e o que falta. Entre casais, um grupo para cada casal. */
export function TodayStatusCard() {
  const { challenge, duel } = useChallenge()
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
    if (!today.query.data) {
      if (today.query.error) return <QueryError query={today.query} />
      return (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
      )
    }
    const myCouple = (
      <>
        <Rows>
          {today.partner && <PartnerTodayRow status={today.partner} />}
          <MyTodayRow status={today.me} />
        </Rows>
        {today.me.trainedToday && today.partner?.trainedToday && <DuoCompleteBanner />}
      </>
    )
    if (!duel) return myCouple
    return (
      <div className="flex flex-col gap-4">
        <section aria-label="Seu casal" className="flex flex-col items-start gap-3">
          <TeamBadge team={duel.myTeam} />
          <div className="w-full">{myCouple}</div>
        </section>
        {duel.rivalTeam && (
          <section
            aria-label="Casal adversário"
            className="flex flex-col items-start gap-3 border-t-2 border-stroke pt-4"
          >
            <TeamBadge team={duel.rivalTeam} />
            <div className="w-full">
              <Rows>
                {duel.rivalTeam.members.map((member) => (
                  <PersonTodayRow
                    key={member.user_id}
                    member={member}
                    status={today.statusOf(member.user_id)}
                    feedFilter="todos"
                  />
                ))}
              </Rows>
            </div>
          </section>
        )}
      </div>
    )
  }

  return (
    <PageSection title="Status de Hoje" aside={formatWeekdayShort(timing.today)}>
      <Card className="flex flex-col">{renderContent()}</Card>
    </PageSection>
  )
}

/** Linhas espelhadas separadas por um fio fino. */
function Rows({ children }: { children: ReactNode }) {
  return <div className="flex flex-col divide-y divide-slate-100">{children}</div>
}
