import { ChevronDown, Plus } from 'lucide-react'
import { useState } from 'react'
import { RewardArt } from '@/components/reward/RewardArt'
import { TextField } from '@/components/ui'
import { DEFAULT_REWARD_EMOJI, REWARD_ICONS } from '@/constants/rewards'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'
import { InlineForm, InlineFormButton } from './InlineForm'
import { RewardIconPicker } from './RewardIconPicker'

type Props = {
  kind: RewardKind
  onAdd: (reward: RewardOption) => void
}

/** Botão "+ Nova recompensa" que abre um mini formulário inline. */
export function NewRewardForm({ kind, onAdd }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [emoji, setEmoji] = useState(DEFAULT_REWARD_EMOJI)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [title, setTitle] = useState('')

  const iconLabel = REWARD_ICONS.find((icon) => icon.emoji === emoji)?.label ?? 'Presente'
  const tone = kind === 'x1' ? 'primary' : 'cooperative'

  function reset() {
    setEmoji(DEFAULT_REWARD_EMOJI)
    setPickerOpen(false)
    setTitle('')
    setIsOpen(false)
  }

  function add() {
    onAdd({ id: crypto.randomUUID(), emoji, title: title.trim(), isCustom: true })
    reset()
  }

  // Escolher a imagem já fecha a grade.
  function pickIcon(next: string) {
    setEmoji(next)
    setPickerOpen(false)
  }

  if (!isOpen) {
    return (
      <InlineFormButton tone={tone} onClick={() => setIsOpen(true)}>
        <Plus className="size-4" aria-hidden /> Nova recompensa
      </InlineFormButton>
    )
  }

  return (
    <InlineForm
      label="Nova recompensa"
      tone={tone}
      canSubmit={title.trim() !== ''}
      onSubmit={add}
      onCancel={reset}
      expanded={pickerOpen}
    >
      <div className="grid grid-cols-[5rem_1fr] gap-2">
        <button
          type="button"
          aria-label={`Imagem da recompensa: ${iconLabel}. Toque para trocar`}
          aria-expanded={pickerOpen}
          onClick={() => setPickerOpen(!pickerOpen)}
          className={cn(
            'flex h-12 items-center justify-center gap-0.5 rounded-md border-2 bg-surface-container-lowest',
            pickerOpen ? 'border-coral' : 'border-stroke',
          )}
        >
          <RewardArt emoji={emoji} className="size-10" />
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
        />
      </div>

      {pickerOpen && <RewardIconPicker value={emoji} onPick={pickIcon} />}
    </InlineForm>
  )
}
