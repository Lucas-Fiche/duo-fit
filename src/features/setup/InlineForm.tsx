import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'

/** Cor conforme o assunto: coral (competitivo) ou roxo (casal). */
type Tone = 'primary' | 'cooperative'

/** Botão tracejado que abre um InlineForm ("+ Nova recompensa", "Personalizar meta de pontos"). */
export function InlineFormButton({ tone, onClick, children }: { tone: Tone; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex h-12 w-full items-center justify-center gap-1 rounded-md border-2 border-dashed border-stroke font-display text-label-lg font-extrabold',
        tone === 'primary' ? 'text-primary' : 'text-tertiary',
      )}
    >
      {children}
    </button>
  )
}

type InlineFormProps = {
  /** Nome do formulário para o leitor de tela. */
  label: string
  tone: Tone
  canSubmit: boolean
  onSubmit: () => void
  onCancel: () => void
  /** Uma parte extra foi aberta (ex.: a grade de imagens): mostra o formulário inteiro de novo. */
  expanded?: boolean
  children: ReactNode
}

/** Mini formulário tracejado dentro da tela, com Cancelar e Adicionar. */
export function InlineForm({ label, tone, canSubmit, onSubmit, onCancel, expanded = false, children }: InlineFormProps) {
  const formRef = useRef<HTMLFormElement>(null)

  // O foco vai para o formulário, e não para o campo: focar o campo abriria o
  // teclado do celular por cima dele antes de a pessoa vê-lo.
  useEffect(() => {
    formRef.current?.focus({ preventScroll: true })
  }, [])

  // Rola só o que faltar para o formulário aparecer inteiro. As chaves importam:
  // em navegadores novos o scrollIntoView devolve uma Promise, e o React a
  // chamaria como função de limpeza (a tela quebraria ao fechar).
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [expanded])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (canSubmit) onSubmit()
  }

  return (
    // scroll-mt/mb: a rolagem desconta o cabeçalho e o botão "Criar Desafio", que são fixos.
    <form
      ref={formRef}
      tabIndex={-1}
      aria-label={label}
      noValidate
      onSubmit={handleSubmit}
      className="flex scroll-mt-40 scroll-mb-32 flex-col gap-3 rounded-md border-2 border-dashed border-stroke p-3 outline-none"
    >
      {children}
      <div className="flex justify-end gap-2">
        <Button variant="tonal" size="md" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" size="md" variant={tone} disabled={!canSubmit}>
          Adicionar
        </Button>
      </div>
    </form>
  )
}
