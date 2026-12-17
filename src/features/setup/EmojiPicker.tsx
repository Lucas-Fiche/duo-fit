import { useState } from 'react'
import { TextField } from '@/components/ui'
import { REWARD_EMOJIS } from '@/constants/rewards'
import { cn } from '@/lib/cn'
import { isSingleEmoji, splitGraphemes } from '@/lib/emoji'

type Props = {
  value: string
  /** Tocou num emoji da grade. */
  onPick: (emoji: string) => void
  /** Digitou 1 emoji válido no campo "outro emoji". */
  onType: (emoji: string) => void
  /** Avisa o formulário se o campo "outro emoji" está com texto inválido. */
  onInvalidChange: (invalid: boolean) => void
}

/**
 * Seletor rápido de emoji da "Nova recompensa" (issue #6): grade com os
 * emojis mais comuns de recompensa e, embaixo, um campo para quem quiser
 * usar outro emoji pelo teclado do celular. Só aceita exatamente 1 emoji.
 */
export function EmojiPicker({ value, onPick, onType, onInvalidChange }: Props) {
  const [typed, setTyped] = useState('')
  const invalid = typed.trim() !== '' && !isSingleEmoji(typed.trim())

  function changeTyped(raw: string) {
    // Se a pessoa toca vários emojis seguidos no teclado, fica o último.
    const graphemes = splitGraphemes(raw.trim())
    const allEmojis = graphemes.length > 0 && graphemes.every(isSingleEmoji)
    const next = allEmojis ? graphemes[graphemes.length - 1] : raw
    setTyped(next)
    const valid = isSingleEmoji(next.trim())
    if (valid) onType(next.trim())
    onInvalidChange(next.trim() !== '' && !valid)
  }

  function pick(emoji: string) {
    setTyped('')
    onInvalidChange(false)
    onPick(emoji)
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border-2 border-stroke bg-surface-container-low p-2">
      <div role="group" aria-label="Emojis de recompensa" className="grid grid-cols-6 gap-1">
        {REWARD_EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-label={emoji}
            aria-pressed={value === emoji && !typed}
            onClick={() => pick(emoji)}
            className={cn(
              'flex aspect-square items-center justify-center rounded-md text-headline-md transition duration-[120ms] active:scale-90',
              value === emoji && !typed
                ? 'bg-surface-container-lowest ring-2 ring-coral'
                : 'hover:bg-surface-container',
            )}
          >
            {emoji}
          </button>
        ))}
      </div>
      <TextField
        label="Ou use outro emoji"
        placeholder="Toque aqui e escolha no teclado de emojis"
        value={typed}
        onChange={(event) => changeTyped(event.target.value)}
        error={invalid ? 'Use só 1 emoji, sem letras ou números.' : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
      />
    </div>
  )
}
