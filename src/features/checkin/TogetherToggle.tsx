import { Lock, Users } from 'lucide-react'
import { Toggle } from '@/components/ui'
import { formatNumber } from '@/constants/activities'

type Props = {
  checked: boolean
  bonusPoints: number
  onChange: (checked: boolean) => void
  /** Texto do aviso quando o toggle está travado pelo registro do parceiro. */
  lockedMessage?: string | null
}

/** "Treinamos juntos hoje?" — soma bônus só na barra Cooperativa. */
export function TogetherToggle({ checked, bonusPoints, onChange, lockedMessage }: Props) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-tertiary/30 bg-tertiary-container/50 p-3">
      <div className="flex items-center gap-3">
        <Users className="size-5 shrink-0 text-tertiary" aria-hidden />
        <div className="flex flex-1 flex-col">
          <span className="font-display text-title-md text-tertiary">Treinamos juntos hoje?</span>
          <span className="text-body-sm text-on-tertiary-container">
            Bônus no Cooperativo (+{formatNumber(bonusPoints)} pts extras, 1x por dia para o casal)
          </span>
        </div>
        <Toggle label="Treinamos juntos hoje?" checked={checked} onChange={onChange} disabled={Boolean(lockedMessage)} />
      </div>
      {lockedMessage && (
        <p className="flex items-start gap-1.5 text-body-sm text-on-tertiary-container">
          <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {lockedMessage}
        </p>
      )}
    </div>
  )
}
