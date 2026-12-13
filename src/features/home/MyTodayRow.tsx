import { ArrowRight, CircleCheck, Clock, Shield } from 'lucide-react'
import { Link } from 'react-router'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { rowActionClass, TodayRow } from './TodayRow'

/** Minha situação hoje, com atalho para o Novo Check-in. */
export function MyTodayRow({ status }: { status: PersonDayStatus }) {
  if (status.trainedToday) {
    return (
      <TodayRow
        icon={<CircleCheck className="size-5 text-success" aria-hidden />}
        title="Você já treinou hoje 💪"
        action={
          <Link to="/check-in" className={rowActionClass}>
            Registrar mais
          </Link>
        }
      />
    )
  }

  if (status.dayOff) {
    return (
      <TodayRow
        icon={<Shield className="size-5 text-tertiary" aria-hidden />}
        title="Você está de Day Off hoje"
        subtitle="Se treinar, o Day Off volta para o seu saldo"
        action={
          <Link to="/check-in" className={rowActionClass}>
            Treinar
          </Link>
        }
      />
    )
  }

  return (
    <TodayRow
      icon={<Clock className="size-5 text-on-surface-variant" aria-hidden />}
      title={status.checkIns.length > 0 ? 'Falta registrar seu treino' : 'Seu check-in ainda pendente'}
      action={
        <Link to="/check-in" className={rowActionClass}>
          Fazer agora <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      }
    />
  )
}
