import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useSaveWeight } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast'
import { parseWeight, WEIGHT_RANGE_ERROR } from '@/lib/weight'
import type { WeightLog } from '@/types/domain'

type WeightDialogProps = {
  weekNumber: number
  /** Pesagem desta semana, se já existir (modo "Editar"). */
  existingLog: WeightLog | null
  onClose: () => void
}

/** Modal para registrar o peso da semana (centralizado: tem campo de texto). */
export function WeightDialog({ weekNumber, existingLog, onClose }: WeightDialogProps) {
  const [value, setValue] = useState(existingLog ? String(existingLog.weight_kg).replace('.', ',') : '')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null) return
    saveWeight.mutate(
      { weightKg: weight, existingLogId: existingLog?.id ?? null },
      {
        onSuccess: () => {
          onClose()
          showToast('Peso salvo')
        },
      },
    )
  }

  return (
    <Sheet
      title={`Peso da semana ${weekNumber}`}
      description="Só você vê o seu peso. Seu parceiro não tem acesso."
      onClose={onClose}
      variant="center"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
        {/* Sem "Cancelar": o "X" do modal já fecha. */}
        <Button type="submit" variant="cooperative" fullWidth isLoading={saveWeight.isPending}>
          Salvar peso
        </Button>
      </form>
    </Sheet>
  )
}
