import { REACTION_EMOJIS, type ReactionEmoji } from '@/constants/reactions'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useToggleReaction } from '@/hooks/useDiary'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import type { Reaction } from '@/types/domain'

type ReactionBarProps = {
  checkInId: string
  reactions: Reaction[]
  /** true quando o check-in é do usuário logado (não dá para reagir ao próprio). */
  isMine: boolean
}

/**
 * Sem VAR: o único "julgamento" de um check-in são as reações.
 *  - No check-in do parceiro: os 4 emojis, cada um liga/desliga.
 *  - No meu check-in: mostra o que o parceiro reagiu ("🔥 Ana reagiu").
 */
export function ReactionBar({ checkInId, reactions, isMine }: ReactionBarProps) {
  const { me, partner } = useChallenge()
  const toggle = useToggleReaction()

  if (isMine) {
    if (reactions.length === 0) return null
    const partnerName = partner ? firstName(partner.profile.display_name) : 'Parceiro'
    return (
      <p className="font-display text-label-lg font-extrabold text-on-surface-variant">
        <span aria-hidden className="mr-1.5 text-[18px]">
          {reactions.map((reaction) => reaction.emoji).join(' ')}
        </span>
        {partnerName} reagiu
      </p>
    )
  }

  const myEmojis = new Set(reactions.filter((reaction) => reaction.user_id === me.user_id).map((r) => r.emoji))

  function handleToggle(emoji: ReactionEmoji) {
    toggle.mutate({ checkInId, emoji, active: myEmojis.has(emoji) })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-label-lg font-extrabold text-on-surface-variant">Reagir</span>
        <div className="flex gap-2 pb-[3px]">
          {REACTION_EMOJIS.map((emoji) => {
            const active = myEmojis.has(emoji)
            return (
              <button
                key={emoji}
                type="button"
                aria-pressed={active}
                aria-label={`Reagir com ${emoji}`}
                disabled={toggle.isPending}
                onClick={() => handleToggle(emoji)}
                className={cn(
                  // Teclinha tátil; marcada = borda e base coral.
                  'press-3d flex size-11 items-center justify-center rounded-md border-2 text-[20px] [--press-depth:3px]',
                  active
                    ? 'border-coral bg-primary-soft [--press-shade:var(--color-coral)]'
                    : 'border-stroke bg-surface-container-lowest',
                )}
              >
                {emoji}
              </button>
            )
          })}
        </div>
      </div>
      {toggle.error && <span className="text-body-sm text-error">{getErrorMessage(toggle.error)}</span>}
    </div>
  )
}
