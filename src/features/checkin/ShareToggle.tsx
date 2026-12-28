import { Eye, Lock } from 'lucide-react'
import { ModeIcon } from '@/components/challenge/ModeIcon'
import { Card, Toggle } from '@/components/ui'
import type { ChallengeMode } from '@/types/domain'

type ShareToggleProps = {
  title: string
  /** O que acontece lá: "Duelo no Casal · +2 pts". */
  detail: string
  mode: ChallengeMode
  checked: boolean
  onChange: (checked: boolean) => void
  /** Motivo de não valer no outro desafio agora: a chave fica desligada e travada. */
  blockedReason?: string | null
  /** Aviso de privacidade, com a chave ligada. */
  notice?: string | null
}

/** "Vale também em…": leva o mesmo check-in (ou Day Off) para o outro desafio. */
export function ShareToggle({ title, detail, mode, checked, onChange, blockedReason, notice }: ShareToggleProps) {
  const isOn = checked && !blockedReason
  const footer = blockedReason ?? (isOn ? notice : null)
  const FooterIcon = blockedReason ? Lock : Eye

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <ModeIcon mode={mode} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="font-display text-title-md tracking-tight break-words text-on-surface">{title}</span>
          <span className="text-body-sm text-on-surface-variant">{detail}</span>
        </div>
        <Toggle label={title} tone="teal" checked={isOn} onChange={onChange} disabled={Boolean(blockedReason)} />
      </div>
      {footer && (
        <p
          role="status"
          className="flex items-start gap-1.5 border-t-2 border-stroke pt-2 text-body-sm text-on-surface-variant"
        >
          <FooterIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {footer}
        </p>
      )}
    </Card>
  )
}
