import { ChevronDown, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { RewardArt } from '@/components/reward/RewardArt'
import { Button, TextField } from '@/components/ui'
import { DEFAULT_REWARD_EMOJI, REWARD_ICONS } from '@/constants/rewards'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'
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
  const formRef = useRef<HTMLFormElement>(null)
  const iconRef = useRef<HTMLButtonElement>(null)

  // O foco vai para a imagem, e não para o campo de texto: focar o campo abriria
  // o teclado do celular por cima do formulário antes de a pessoa vê-lo.
  useEffect(() => {
    if (isOpen) iconRef.current?.focus({ preventScroll: true })
  }, [isOpen])

  // Ao abrir o formulário ou a grade, rola só o que faltar para aparecer inteiro.
  useEffect(() => {
    if (isOpen) formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isOpen, pickerOpen])

  const iconLabel = REWARD_ICONS.find((icon) => icon.emoji === emoji)?.label ?? 'Presente'
  const accent = kind === 'x1' ? 'text-primary' : 'text-tertiary'

  function reset() {
    setEmoji(DEFAULT_REWARD_EMOJI)
    setPickerOpen(false)
    setTitle('')
    setIsOpen(false)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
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
    // scroll-mt/mb: a rolagem desconta o cabeçalho e o botão "Criar Desafio", que são fixos.
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className="flex scroll-mt-40 scroll-mb-32 flex-col gap-3 rounded-md border-2 border-dashed border-stroke p-3"
    >
      <div className="grid grid-cols-[5rem_1fr] gap-2">
        <button
          ref={iconRef}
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

      <div className="flex justify-end gap-2">
        <Button variant="tonal" size="md" onClick={reset}>
          Cancelar
        </Button>
        <Button
          type="submit"
          size="md"
          variant={kind === 'x1' ? 'primary' : 'cooperative'}
          disabled={!title.trim()}
        >
          Adicionar
        </Button>
      </div>
    </form>
  )
}
