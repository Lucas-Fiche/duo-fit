import { useChallenge } from '@/contexts/ChallengeContext'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { firstName } from '@/lib/names'
import type { MemberWithProfile } from '@/types/domain'
import { SeeWorkoutLink } from './SeeWorkoutLink'
import { TodayRow } from './TodayRow'
import { DAY_OFF_ICON, DONE_ICON, PENDING_ICON } from './todayRowIcons'
import { trainedSubtitle } from './todayRowStatus'

/** Linha de um adversário no Status de Hoje: só informa (cutucar é coisa do próprio casal). */
export function RivalTodayRow({ member, status }: { member: MemberWithProfile; status: PersonDayStatus }) {
  const { challenge } = useChallenge()
  const name = firstName(member.profile.display_name)

  if (status.trainedToday) {
    return (
      <TodayRow
        {...DONE_ICON}
        title={name}
        subtitle={trainedSubtitle(status, challenge.timezone)}
        action={<SeeWorkoutLink name={name} filter="todos" />}
      />
    )
  }
  if (status.dayOff) return <TodayRow {...DAY_OFF_ICON} title={name} subtitle="De Day Off hoje" />
  return <TodayRow {...PENDING_ICON} title={name} subtitle="Ainda não treinou" />
}
