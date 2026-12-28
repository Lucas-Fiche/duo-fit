import { Check, ChevronRight, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import { cardClasses, Sheet } from '@/components/ui'
import { CHALLENGE_MODES, creatableModes } from '@/constants/challengeModes'
import { useChallenge } from '@/contexts/ChallengeContext'
import { getChallengeTiming, getTimingLabel } from '@/lib/challengeTiming'
import { cn } from '@/lib/cn'
import { selectChallenge } from '@/lib/selectedChallenge'
import type { ChallengeDetails } from '@/types/domain'
import { ModeIcon } from './ModeIcon'

/** "Seus desafios": troca o desafio que o app inteiro mostra, ou começa um do tipo que falta. */
export function ChallengesSheet({ onClose }: { onClose: () => void }) {
  const { challenge, me, other } = useChallenge()
  const navigate = useNavigate()
  const ongoing = other ? [challenge, other.challenge] : [challenge]
  // Ordem fixa por modalidade: trocar de desafio não embaralha a lista.
  const options = [...ongoing].sort((a, b) => a.mode.localeCompare(b.mode))

  function choose(id: string) {
    onClose()
    // Os guards levam à tela certa (abas ou sala de espera).
    if (id !== challenge.id) selectChallenge(me.user_id, id)
  }

  return (
    <Sheet title="Seus desafios" variant="center" onClose={onClose}>
      <div className="flex flex-col gap-3">
        {options.map((option) => (
          <ChallengeOption
            key={option.id}
            challenge={option}
            selected={option.id === challenge.id}
            onChoose={() => choose(option.id)}
          />
        ))}
        {creatableModes(ongoing).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => navigate('/lobby')}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-dashed border-stroke p-3 text-left active:scale-[0.99]"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
              <Plus className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 font-display text-title-md tracking-tight text-primary">
              Criar ou entrar em um {CHALLENGE_MODES[mode].label}
            </span>
            <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden />
          </button>
        ))}
        <p className="text-center text-body-sm text-balance text-on-surface-variant">
          Dá para ter um desafio de cada tipo ao mesmo tempo.
        </p>
      </div>
    </Sheet>
  )
}

type ChallengeOptionProps = { challenge: ChallengeDetails; selected: boolean; onChoose: () => void }

function ChallengeOption({ challenge, selected, onChoose }: ChallengeOptionProps) {
  const status = challenge.status === 'waiting' ? 'Aguardando' : getTimingLabel(getChallengeTiming(challenge))
  return (
    <button
      type="button"
      aria-current={selected}
      onClick={onChoose}
      className={cn(
        cardClasses({ tone: selected ? 'coral' : 'default' }),
        'flex w-full items-center gap-3 p-3 text-left active:scale-[0.99]',
      )}
    >
      <ModeIcon mode={challenge.mode} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-display text-title-md tracking-tight break-words text-on-surface">{challenge.name}</span>
        <span className="text-body-sm text-on-surface-variant">
          {CHALLENGE_MODES[challenge.mode].label} · {status}
        </span>
      </span>
      {selected && <Check className="size-6 shrink-0 text-primary" aria-hidden />}
    </button>
  )
}
