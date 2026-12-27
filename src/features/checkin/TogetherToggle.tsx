import { Lock } from 'lucide-react'
import { AvatarPair, Card, Toggle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'
import type { MemberWithProfile } from '@/types/domain'

type Props = {
  checked: boolean
  bonusPoints: number
  /** Onde o bônus soma: "na meta do casal" ou "no placar do casal". */
  bonusTarget: string
  /** Eu e meu par, nessa ordem: a minha foto fica por cima, como no card do Diário. */
  couple: MemberWithProfile[]
  /** Primeiro nome do parceiro (o check-in vale para ele também). */
  partnerName: string
  onChange: (checked: boolean) => void
  /** Texto do aviso quando o toggle está travado pelo registro do parceiro. */
  lockedMessage?: string | null
}

/**
 * "Treinamos juntos hoje?": o check-in vale para os dois (o banco registra
 * o do parceiro) e soma o bônus do casal (1x por dia).
 */
export function TogetherToggle({
  checked,
  bonusPoints,
  bonusTarget,
  couple,
  partnerName,
  onChange,
  lockedMessage,
}: Props) {
  return (
    <Card tone="cooperative" className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <AvatarPair members={couple} firstOnTop />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-title-md tracking-tight text-tertiary">Treinamos juntos hoje?</span>
          <span className="text-body-sm text-on-tertiary-container">
            {`Vale para ${partnerName} também • +${formatNumber(bonusPoints)} pts extras ${bonusTarget} (1x por dia)`}
          </span>
        </div>
        <Toggle
          label="Treinamos juntos hoje?"
          checked={checked}
          onChange={onChange}
          disabled={Boolean(lockedMessage)}
        />
      </div>
      {lockedMessage && (
        <p className="flex items-start gap-1.5 border-t-2 border-tertiary-line pt-2 text-body-sm text-on-tertiary-container">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {lockedMessage}
        </p>
      )}
    </Card>
  )
}
