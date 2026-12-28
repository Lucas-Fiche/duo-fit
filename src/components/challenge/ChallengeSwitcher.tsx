import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { HEADER_PILL } from '@/components/layout/HeaderPill'
import { CHALLENGE_MODES, creatableModes } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { cn } from '@/lib/cn'
import { ChallengesSheet } from './ChallengesSheet'

/**
 * Pílula com a modalidade do desafio na tela; o toque abre "Seus desafios".
 * Some quando não há o que trocar nem o que começar (só o Duelo no Casal, sem
 * o Duelo entre Casais liberado).
 */
export function ChallengeSwitcher() {
  const { challenge, other } = useChallenge()
  const [open, setOpen] = useState(false)
  const { label, icon: Icon } = CHALLENGE_MODES[challenge.mode]
  if (!other && creatableModes([challenge]).length === 0) return null

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}. Trocar de desafio`}
        onClick={() => setOpen(true)}
        className={cn(HEADER_PILL, 'border-b-4 text-on-surface transition-transform active:scale-[0.98]')}
      >
        <Icon className="size-4 text-primary" aria-hidden />
        {label}
        <ChevronDown className="size-4" aria-hidden />
      </button>
      {open && <ChallengesSheet onClose={() => setOpen(false)} />}
    </>
  )
}
