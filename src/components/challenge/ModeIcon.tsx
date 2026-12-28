import { CHALLENGE_MODES } from '@/constants/challengeModes'
import { cn } from '@/lib/cn'
import type { ChallengeMode } from '@/types/domain'

/** Ícone da modalidade num círculo claro (lista de desafios e "Vale também em…"). */
export function ModeIcon({ mode }: { mode: ChallengeMode }) {
  const { icon: Icon, iconTone } = CHALLENGE_MODES[mode]
  return (
    <span className={cn('flex size-10 shrink-0 items-center justify-center rounded-full', iconTone)}>
      <Icon className="size-5" aria-hidden />
    </span>
  )
}
