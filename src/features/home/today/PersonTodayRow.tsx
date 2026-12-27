import type { ReactNode } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { firstName } from '@/lib/names'
import type { FeedFilter, MemberWithProfile } from '@/types/domain'
import { SeeWorkoutLink } from './SeeWorkoutLink'
import { TodayRow } from './TodayRow'
import { DAY_OFF_ICON, DONE_ICON, PENDING_ICON } from './todayRowIcons'
import { trainedSubtitle } from './todayRowStatus'

type Props = {
  member: MemberWithProfile
  status: PersonDayStatus
  /** Filtro do Diário aberto por "Ver treino". */
  feedFilter: FeedFilter
  /** Só para quem ainda não treinou: texto e botão próprios (ex.: "Cutucar"). */
  pendingSubtitle?: ReactNode
  pendingAction?: ReactNode
}

/**
 * Linha de outra pessoa no Status de Hoje (mesma estrutura da minha):
 * treinou → "Ver treino"; de Day Off ou ainda sem treino → só informa.
 */
export function PersonTodayRow({ member, status, feedFilter, pendingSubtitle, pendingAction }: Props) {
  const { challenge } = useChallenge()
  const name = firstName(member.profile.display_name)

  if (status.trainedToday) {
    return (
      <TodayRow
        {...DONE_ICON}
        title={name}
        subtitle={trainedSubtitle(status, challenge.timezone)}
        action={<SeeWorkoutLink name={name} filter={feedFilter} />}
      />
    )
  }
  if (status.dayOff) return <TodayRow {...DAY_OFF_ICON} title={name} subtitle="De Day Off hoje" />
  return (
    <TodayRow {...PENDING_ICON} title={name} subtitle={pendingSubtitle ?? 'Ainda não treinou'} action={pendingAction} />
  )
}
