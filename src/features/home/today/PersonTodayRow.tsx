import type { ReactNode } from 'react'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { firstName } from '@/lib/names'
import type { FeedFilter, MemberWithProfile } from '@/types/domain'
import { SeeWorkoutLink } from './SeeWorkoutLink'
import { StatusAvatar } from './StatusAvatar'
import { TodayRow } from './TodayRow'
import { TrainedSubtitle } from './TrainedSubtitle'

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
  const name = firstName(member.profile.display_name)

  if (status.firstWorkout) {
    return (
      <TodayRow
        media={<StatusAvatar member={member} state="done" />}
        title={name}
        subtitle={<TrainedSubtitle status={status} />}
        action={<SeeWorkoutLink name={name} filter={feedFilter} workout={status.firstWorkout} />}
      />
    )
  }
  if (status.dayOff) {
    return <TodayRow media={<StatusAvatar member={member} state="dayOff" />} title={name} subtitle="De Day Off hoje" />
  }
  return (
    <TodayRow
      media={<StatusAvatar member={member} state="pending" />}
      title={name}
      subtitle={pendingSubtitle ?? 'Ainda não treinou'}
      action={pendingAction}
    />
  )
}
