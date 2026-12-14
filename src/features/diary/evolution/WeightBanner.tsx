import { ArrowRight, Pencil, Scale } from 'lucide-react'
import { buttonClasses, Card } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import type { WeightLog } from '@/types/domain'

type WeightBannerProps = {
  weekNumber: number
  /** Pesagem desta semana (null = ainda não registrou). */
  currentLog: WeightLog | null
  hideValues: boolean
  onOpen: () => void
}

/**
 * Banner roxo "Pesagem semanal". Se o peso da semana ainda não foi
 * registrado, vira um botão tátil grande que convida a registrar; senão,
 * mostra o valor com "Editar".
 */
export function WeightBanner({ weekNumber, currentLog, hideValues, onOpen }: WeightBannerProps) {
  if (currentLog) {
    return (
      <Card tone="cooperative" className="flex items-center gap-3 p-3.5">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
          <Scale className="size-5" aria-hidden />
        </span>
        <p className="flex min-w-0 flex-1 flex-col">
          <span className="text-body-sm text-on-surface-variant">Peso da semana {weekNumber}</span>
          <strong className="tabular font-display text-title-md font-extrabold text-on-surface">
            {hideValues ? '••,• kg' : `${formatNumber(currentLog.weight_kg)} kg`}
          </strong>
        </p>
        <button type="button" onClick={onOpen} className={buttonClasses({ variant: 'outline', size: 'sm' })}>
          <Pencil className="size-3.5" aria-hidden /> Editar
        </button>
      </Card>
    )
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="press-3d flex w-full items-center gap-3 rounded-2xl bg-tertiary p-4 text-left text-on-tertiary [--press-shade:var(--color-tertiary-shade)]"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-on-tertiary/15">
        <Scale className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-display text-label-sm font-extrabold tracking-wide uppercase opacity-80">
          Pesagem semanal
        </span>
        <span className="font-display text-title-md font-extrabold">Check-in de peso liberado!</span>
        <span className="text-body-sm opacity-90">Registrar o peso da semana {weekNumber}</span>
      </span>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </button>
  )
}
