import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useSaveWeight } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import type { WeightLog } from '@/types/domain'

type WeightDialogProps = {
  weekNumber: number
  /** Pesagem desta semana, se já existir (modo "Editar"). */
  existingLog: WeightLog | null
  onClose: () => void
}

/** Aceita "76,4" ou "76.4". */
function parseWeight(raw: string): number | null {
  const value = Number(raw.replace(',', '.').trim())
  return Number.isFinite(value) && value >= 20 && value <= 400 ? Math.round(value * 10) / 10 : null
}

/** Folha para registrar o peso da semana. */
export function WeightDialog({ weekNumber, existingLog, onClose }: WeightDialogProps) {
  const [value, setValue] = useState(existingLog ? String(existingLog.weight_kg).replace('.', ',') : '')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null) return
    saveWeight.mutate({ weightKg: weight, existingLogId: existingLog?.id ?? null }, { onSuccess: onClose })
  }

  return (
    <Sheet
      title={`Peso da semana ${weekNumber}`}
      description="Só você vê o seu peso. Seu parceiro não tem acesso."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          label="Peso (kg)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Ex.: 76,4"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          error={touched && weight === null ? 'Informe um peso entre 20 e 400 kg' : undefined}
          autoFocus
        />
        <ErrorMessage message={saveWeight.error ? getErrorMessage(saveWeight.error) : null} />
        <div className="flex gap-3">
          <Button variant="tonal" className="flex-1" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" variant="cooperative" className="flex-1" isLoading={saveWeight.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
