import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, TextField } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { RewardKind, RewardOption } from '@/types/domain'

/** Pega só o primeiro emoji digitado (alguns emojis ocupam vários caracteres). */
function firstGrapheme(value: string): string {
  const segments = new Intl.Segmenter('pt-BR', { granularity: 'grapheme' }).segment(value.trim())
  return segments[Symbol.iterator]().next().value?.segment ?? ''
}

type Props = {
  kind: RewardKind
  onAdd: (reward: RewardOption) => void
}

/** Botão "+ Nova recompensa" que abre um mini formulário inline. */
export function NewRewardForm({ kind, onAdd }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [emoji, setEmoji] = useState('')
  const [title, setTitle] = useState('')

  const accent = kind === 'x1' ? 'text-primary' : 'text-tertiary'

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!title.trim()) return
    onAdd({ id: crypto.randomUUID(), emoji: firstGrapheme(emoji) || '🎁', title: title.trim(), isCustom: true })
    setEmoji('')
    setTitle('')
    setIsOpen(false)
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={cn(
          'flex h-11 w-full items-center justify-center gap-1 rounded-md border border-dashed border-outline text-label-lg',
          accent,
        )}
      >
        <Plus className="size-4" aria-hidden /> Nova recompensa
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-md border border-dashed border-outline p-3">
      <div className="grid grid-cols-[4rem_1fr] gap-2">
        <TextField
          aria-label="Emoji"
          placeholder="🎁"
          value={emoji}
          onChange={(e) => setEmoji(e.target.value)}
          className="text-center text-headline-md"
        />
        <TextField
          aria-label="Nome da recompensa"
          placeholder="Ex.: Café da manhã na cama"
          maxLength={40}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="tonal" size="md" onClick={() => setIsOpen(false)}>
          Cancelar
        </Button>
        <Button type="submit" size="md" variant={kind === 'x1' ? 'primary' : 'cooperative'} disabled={!title.trim()}>
          Adicionar
        </Button>
      </div>
    </form>
  )
}
