import { Shield } from 'lucide-react'
import { formatRemaining } from '@/lib/format'

type Props = {
  cardsLeft: number | undefined
  /** Motivo de não poder usar agora (null = disponível). */
  blockedReason: string | null
  onClick: () => void
}

/** Botão "Usar Day Off" no modo atividade (print 3): opção tátil em roxo. */
export function DayOffButton({ cardsLeft, blockedReason, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={Boolean(blockedReason)}
      className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-tertiary-line bg-tertiary-soft px-3.5 py-3 text-left transition-transform duration-[120ms] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
        <Shield className="size-5" aria-hidden />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-title-md tracking-tight text-tertiary">Usar Day Off</span>
        {blockedReason && <span className="text-body-sm text-on-surface-variant">{blockedReason}</span>}
      </span>
      {cardsLeft !== undefined && (
        <span className="font-display text-label-lg font-extrabold whitespace-nowrap text-tertiary">
          {formatRemaining(cardsLeft)}
        </span>
      )}
    </button>
  )
}
