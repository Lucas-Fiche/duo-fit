import { ArrowRight, Pencil, Scale } from 'lucide-react'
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
 * registrado, convida a registrar; senão, mostra o valor com "Editar".
 */
export function WeightBanner({ weekNumber, currentLog, hideValues, onOpen }: WeightBannerProps) {
  if (currentLog) {
    return (
      <div className="flex items-center gap-3 rounded-lg bg-surface-container-lowest p-3 shadow-card">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-tertiary">
          <Scale className="size-4" aria-hidden />
        </span>
        <p className="flex-1 text-body-sm text-on-surface-variant">
          Peso da semana {weekNumber} registrado:{' '}
          <strong className="text-label-lg text-on-surface">
            {hideValues ? '••,• kg' : `${formatNumber(currentLog.weight_kg)} kg`}
          </strong>
        </p>
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-label-sm text-tertiary hover:bg-tertiary-container"
        >
          <Pencil className="size-3.5" aria-hidden /> Editar
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full items-center gap-3 rounded-lg bg-tertiary p-4 text-left text-on-tertiary shadow-card transition duration-[120ms] active:scale-[0.99]"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-on-tertiary/15">
        <Scale className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-label-sm opacity-80">Pesagem semanal</span>
        <span className="text-title-md">Check-in semanal de peso liberado!</span>
        <span className="inline-flex items-center gap-1 text-label-lg underline-offset-2">
          Registrar peso da semana <ArrowRight className="size-4" aria-hidden />
        </span>
      </span>
    </button>
  )
}
