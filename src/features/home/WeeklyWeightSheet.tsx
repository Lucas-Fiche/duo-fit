import { Lock } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useSaveWeight } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import { parseWeight, WEIGHT_RANGE_ERROR } from '@/lib/weight'

type WeeklyWeightSheetProps = {
  weekNumber: number
  onClose: () => void
  onIgnore: () => void
}

/** Modal do botão roxo: registra o peso que falta nesta semana (ou ignora a semana). */
export function WeeklyWeightSheet({ weekNumber, onClose, onIgnore }: WeeklyWeightSheetProps) {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null || saveWeight.isPending) return
    // O cache das pesagens recarrega: a meta de água e o botão se atualizam sozinhos.
    saveWeight.mutate({ weightKg: weight, existingLogId: null }, { onSuccess: onClose })
  }

  return (
    <Sheet
      title="Hora de registrar seu peso"
      description={`Ainda falta o seu peso desta semana (semana ${weekNumber} do desafio).`}
      onClose={onClose}
      variant="center"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="flex items-start gap-2 rounded-2xl border-2 border-tertiary-line bg-tertiary-soft p-3 text-body-sm text-on-surface">
          <Lock className="mt-0.5 size-4 shrink-0 text-tertiary" aria-hidden />
          <span>Só você vê o seu peso. Seu parceiro não tem acesso a ele.</span>
        </p>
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
          <Button type="button" variant="ghost" fullWidth disabled={saveWeight.isPending} onClick={onIgnore}>
            Ignorar peso desta semana
          </Button>
        </div>
      </form>
    </Sheet>
  )
}
