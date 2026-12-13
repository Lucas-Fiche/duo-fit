import { ChevronDown, CircleCheck, Dumbbell, Flame, RefreshCw, Shield, ShieldCheck, Sparkles } from 'lucide-react'
import { Card, TextArea } from '@/components/ui'

type Props = {
  cardsLeft: number
  reason: string
  onReasonChange: (reason: string) => void
  /** Volta para o catálogo de atividades. */
  onCancel: () => void
}

/** Modo Carta de Imunidade / Day Off (print 3b). */
export function DayOffPanel({ cardsLeft, reason, onReasonChange, onCancel }: Props) {
  return (
    <div className="flex flex-col gap-4">
      {/* Catálogo recolhido: toque para voltar */}
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-2 rounded-md border border-outline-variant bg-surface-container-low px-3 py-2.5 text-body-sm text-on-surface-variant"
      >
        <Dumbbell className="size-4" aria-hidden />
        <span className="flex-1 text-left">Catálogo de atividades (desabilitado)</span>
        <ChevronDown className="size-4" aria-hidden />
      </button>

      {/* Carta selecionada (toque para desmarcar) */}
      <button
        type="button"
        aria-pressed="true"
        onClick={onCancel}
        className="flex items-center gap-3 rounded-lg border-2 border-tertiary bg-tertiary-container p-4 text-left"
      >
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
          <Shield className="size-5" aria-hidden />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="font-display text-title-md text-on-tertiary-container">Usar Carta de Imunidade / Day Off</span>
          <span className="tabular text-label-sm text-tertiary">
            Restam {cardsLeft} {cardsLeft === 1 ? 'carta disponível' : 'cartas disponíveis'}
          </span>
        </span>
        <CircleCheck className="size-6 shrink-0 text-tertiary" aria-hidden />
      </button>

      <Card className="flex flex-col gap-3">
        <h2 className="flex items-center gap-2 font-display text-title-md">
          <ShieldCheck className="size-5 text-tertiary" aria-hidden /> Como funciona o Day Off
        </h2>
        <ul className="flex flex-col gap-2 text-body-sm">
          <li className="flex items-start gap-2">
            <Flame className="mt-px size-4 shrink-0 text-coral-accent" aria-hidden />
            Protege sua sequência (streak) de hoje
          </li>
          <li className="flex items-start gap-2">
            <Sparkles className="mt-px size-4 shrink-0 text-tertiary" aria-hidden />
            Vale 0 pontos e não precisa de foto
          </li>
          <li className="flex items-start gap-2">
            <RefreshCw className="mt-px size-4 shrink-0 text-success" aria-hidden />
            Se você acabar treinando hoje, a carta é estornada automaticamente
          </li>
        </ul>
      </Card>

      <Card>
        <TextArea
          label="Motivo do Day Off (opcional)"
          placeholder="Ex: Descanso muscular, viagem, imprevisto…"
          maxLength={200}
          value={reason}
          onChange={(e) => onReasonChange(e.target.value)}
        />
      </Card>
    </div>
  )
}
