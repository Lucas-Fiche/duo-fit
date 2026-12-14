import { ChevronDown, Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, TextField } from '@/components/ui'
import { DEFAULT_REWARD_EMOJI } from '@/constants/rewards'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'
import { EmojiPicker } from './EmojiPicker'

type Props = {
  kind: RewardKind
  onAdd: (reward: RewardOption) => void
}

/** Botão "+ Nova recompensa" que abre um mini formulário inline. */
export function NewRewardForm({ kind, onAdd }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [emoji, setEmoji] = useState(DEFAULT_REWARD_EMOJI)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [emojiInvalid, setEmojiInvalid] = useState(false)
  const [title, setTitle] = useState('')

  const accent = kind === 'x1' ? 'text-primary' : 'text-tertiary'

  function reset() {
    setEmoji(DEFAULT_REWARD_EMOJI)
    setPickerOpen(false)
    setEmojiInvalid(false)
    setTitle('')
    setIsOpen(false)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim() || emojiInvalid) return
    onAdd({ id: crypto.randomUUID(), emoji, title: title.trim(), isCustom: true })
    reset()
  }

  // Fechar o seletor descarta um texto inválido no "outro emoji" (ele some
  // junto), senão o "Adicionar" ficaria travado sem aviso visível.
  function togglePicker() {
    if (pickerOpen) setEmojiInvalid(false)
    setPickerOpen(!pickerOpen)
  }

  // Escolher na grade já fecha o seletor; digitar no "outro emoji" mantém aberto.
  function pickFromGrid(next: string) {
    setEmoji(next)
    setPickerOpen(false)
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex h-12 w-full items-center justify-center gap-1 rounded-md border-2 border-dashed border-stroke font-display text-label-lg font-extrabold',
          accent,
        )}
      >
        <Plus className="size-4" aria-hidden /> Nova recompensa
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-md border-2 border-dashed border-stroke p-3">
      <div className="grid grid-cols-[4.5rem_1fr] gap-2">
        <button
          type="button"
          aria-label={`Ícone da recompensa: ${emoji}. Toque para trocar`}
          aria-expanded={pickerOpen}
          onClick={togglePicker}
          className={cn(
            'flex h-12 items-center justify-center gap-0.5 rounded-md border-2 bg-surface-container-lowest',
            pickerOpen ? 'border-coral' : 'border-stroke',
          )}
        >
          <span className="text-headline-md leading-none">{emoji}</span>
          <ChevronDown
            className={cn('size-4 text-on-surface-variant transition-transform', pickerOpen && 'rotate-180')}
            aria-hidden
          />
        </button>
        <TextField
          aria-label="Nome da recompensa"
          placeholder="Ex.: Café da manhã na cama"
          maxLength={40}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>

      {pickerOpen && (
        <EmojiPicker value={emoji} onPick={pickFromGrid} onType={setEmoji} onInvalidChange={setEmojiInvalid} />
      )}

      <div className="flex justify-end gap-2">
        <Button variant="tonal" size="md" onClick={reset}>
          Cancelar
        </Button>
        <Button
          type="submit"
          size="md"
          variant={kind === 'x1' ? 'primary' : 'cooperative'}
          disabled={!title.trim() || emojiInvalid}
        >
          Adicionar
        </Button>
      </div>
    </form>
  )
}
