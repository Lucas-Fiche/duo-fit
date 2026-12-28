import { useState, type FormEvent, type ReactNode } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { useSaveWeight } from '@/hooks/useEvolution'
import { getErrorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast'
import { parseWeight, WEIGHT_RANGE_ERROR } from '@/lib/weight'
import type { WeightLog } from '@/types/domain'

type WeightFormProps = {
  /** Pesagem desta semana, se já existir (modo "Editar"). */
  existingLog?: WeightLog | null
  onSaved: () => void
  /** Explicação acima do campo. */
  intro?: ReactNode
  /** Ação secundária abaixo de "Salvar peso"; recebe se o envio está em andamento. */
  renderSecondary?: (isSaving: boolean) => ReactNode
}

/** Campo de peso + "Salvar peso": o mesmo formulário no botão roxo da Home e na aba Evolução. */
export function WeightForm({ existingLog = null, onSaved, intro, renderSecondary }: WeightFormProps) {
  const [value, setValue] = useState(existingLog ? String(existingLog.weight_kg).replace('.', ',') : '')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null || saveWeight.isPending) return
    // O cache das pesagens recarrega: a meta de água e o botão roxo se atualizam sozinhos.
    saveWeight.mutate(
      { weightKg: weight, existingLogId: existingLog?.id ?? null },
      {
        onSuccess: () => {
          onSaved()
          showToast(saveWeight.alsoInOther ? 'Peso salvo nos dois desafios' : 'Peso salvo')
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {intro}
      <TextField
        label="Peso (kg)"
        inputMode="decimal"
        autoComplete="off"
        placeholder="Ex.: 76,4"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        error={touched && weight === null ? WEIGHT_RANGE_ERROR : undefined}
        autoFocus
      />
      <ErrorMessage message={saveWeight.error ? getErrorMessage(saveWeight.error) : null} />
      <div className="flex flex-col gap-2">
        <Button type="submit" variant="cooperative" fullWidth isLoading={saveWeight.isPending}>
          Salvar peso
        </Button>
        {renderSecondary?.(saveWeight.isPending)}
      </div>
    </form>
  )
}
