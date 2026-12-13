import { Shield } from 'lucide-react'
import { Badge } from '@/components/ui'

type Props = {
  cardsLeft: number | undefined
  /** Motivo de não poder usar agora (null = disponível). */
  blockedReason: string | null
  onClick: () => void
}

/** Botão "Usar Carta de Imunidade / Day Off" no modo atividade (print 3). */
export function DayOffButton({ cardsLeft, blockedReason, onClick }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={Boolean(blockedReason)}
      className="flex w-full items-center gap-2 rounded-md border border-dashed border-tertiary/60 bg-surface-container-lowest px-3 py-3 text-left text-tertiary transition hover:bg-tertiary-container/40 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Shield className="size-5 shrink-0" aria-hidden />
      <span className="flex flex-1 flex-col">
        <span className="text-label-lg">Usar Carta de Imunidade / Day Off</span>
        {blockedReason && <span className="text-body-sm text-on-surface-variant">{blockedReason}</span>}
      </span>
      {cardsLeft !== undefined && <Badge tone="cooperative">Restam {cardsLeft}</Badge>}
    </button>
  )
}
