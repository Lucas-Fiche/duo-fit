import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { useChallenge } from '@/contexts/ChallengeContext'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { TodayRow } from './TodayRow'
import { rowPrimaryAction, rowSoftAction } from './todayRowActions'
import { DAY_OFF_ICON, DONE_ICON, PENDING_ICON } from './todayRowIcons'
import { trainedSubtitle } from './todayRowStatus'

/** Minha linha no Status de Hoje, sempre com o atalho para o Novo Check-in. */
export function MyTodayRow({ status }: { status: PersonDayStatus }) {
  const { challenge } = useChallenge()

  if (status.trainedToday) {
    return (
      <TodayRow
        {...DONE_ICON}
        title="Você"
        subtitle={trainedSubtitle(status, challenge.timezone)}
        action={
          <Link to="/check-in" className={rowSoftAction}>
            <Plus className="size-4 max-[359px]:hidden" aria-hidden /> Registrar mais
          </Link>
        }
      />
    )
  }

  if (status.dayOff) {
    return (
      <TodayRow
        {...DAY_OFF_ICON}
        title="Você"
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
      {...PENDING_ICON}
      title="Você"
      subtitle="Ainda não treinou"
      action={
        <Link to="/check-in" className={rowPrimaryAction}>
          Fazer check-in
        </Link>
      }
    />
  )
}
