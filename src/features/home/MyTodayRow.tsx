import { ArrowRight, CircleCheck, Clock, Shield } from 'lucide-react'
import { Link } from 'react-router'
import type { PersonDayStatus } from '@/hooks/useTodayStatus'
import { TodayRow } from './TodayRow'
import { rowPrimaryAction, rowSecondaryAction } from './todayRowActions'

/** Minha situação hoje, com atalho para o Novo Check-in. */
export function MyTodayRow({ status }: { status: PersonDayStatus }) {
  if (status.trainedToday) {
    return (
      <TodayRow
        icon={<CircleCheck className="size-5 text-success" aria-hidden />}
        iconBg="bg-success-container"
        title="Você já treinou hoje"
        action={
          <Link to="/check-in" className={rowSecondaryAction}>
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
        iconBg="bg-tertiary-container"
        title="Você está de Day Off hoje"
        subtitle="Se treinar, o Day Off volta para o seu saldo"
        action={
          <Link to="/check-in" className={rowSecondaryAction}>
            Treinar
          </Link>
        }
      />
    )
  }

  return (
    <TodayRow
      icon={<Clock className="size-5 text-on-surface-variant" aria-hidden />}
      title={status.checkIns.length > 0 ? 'Falta registrar seu treino' : 'Seu check-in está pendente'}
      action={
        <Link to="/check-in" className={rowPrimaryAction}>
          Fazer agora <ArrowRight className="size-4" aria-hidden />
        </Link>
      }
    />
  )
}
