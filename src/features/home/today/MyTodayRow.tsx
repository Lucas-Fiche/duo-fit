import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { firstName } from '@/lib/names'
import { StatusAvatar } from './StatusAvatar'
import { TodayRow } from './TodayRow'
import { rowPrimaryAction, rowSoftAction } from './todayRowActions'
import { TrainedSubtitle } from './TrainedSubtitle'

/** Minha linha no Status de Hoje, sempre com o atalho para o Novo Check-in. */
export function MyTodayRow({ status }: { status: PersonDayStatus }) {
  const { me } = useChallenge()
  const name = firstName(me.profile.display_name)

  if (status.trainedToday) {
    return (
      <TodayRow
        media={<StatusAvatar member={me} state="done" />}
        title={name}
        isMe
        subtitle={<TrainedSubtitle status={status} />}
        action={
          <Link to="/check-in" className={rowSoftAction} aria-label="Registrar mais um check-in">
            <Plus className="size-4 max-[359px]:hidden" aria-hidden /> Registrar
          </Link>
        }
      />
    )
  }

  if (status.dayOff) {
    return (
      <TodayRow
        media={<StatusAvatar member={me} state="dayOff" />}
        title={name}
        isMe
        subtitle="De Day Off hoje"
        action={
          <Link
            to="/check-in"
            className={rowSoftAction}
            aria-label="Treinar mesmo assim (o Day Off volta para o saldo)"
          >
            Treinar
          </Link>
        }
      />
    )
  }

  return (
    <TodayRow
      media={<StatusAvatar member={me} state="pending" />}
      title={name}
      isMe
      subtitle="Ainda não treinou"
      action={
        <Link to="/check-in" className={rowPrimaryAction}>
          Fazer check-in
        </Link>
      }
    />
  )
}
