import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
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

/** Folha (dialog nativo) para registrar o peso da semana. */
export function WeightDialog({ weekNumber, existingLog, onClose }: WeightDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState(existingLog ? String(existingLog.weight_kg).replace('.', ',') : '')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()

  // O <dialog> nativo cuida do foco, do fundo escuro e da tecla Esc.
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null) return
    saveWeight.mutate({ weightKg: weight, existingLogId: existingLog?.id ?? null }, { onSuccess: onClose })
  }

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="weight-dialog-title"
      className="mx-auto mt-auto mb-0 w-full max-w-md rounded-t-xl bg-surface-container-lowest p-0 backdrop:bg-on-surface/40"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-5 pb-safe">
        <div className="flex flex-col gap-1">
          <h2 id="weight-dialog-title" className="font-display text-headline-md text-on-surface">
            Peso da semana {weekNumber}
          </h2>
          <p className="text-body-sm text-on-surface-variant">Só você vê o seu peso. Seu parceiro não tem acesso.</p>
        </div>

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
          <Button variant="tonal" className="flex-1" onClick={() => dialogRef.current?.close()}>
            Cancelar
          </Button>
          <Button type="submit" variant="cooperative" className="flex-1" isLoading={saveWeight.isPending}>
            Salvar
          </Button>
        </div>
      </form>
    </dialog>
  )
}
