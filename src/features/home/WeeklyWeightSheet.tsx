import { Lock } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { useSaveWeight } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast'
import { parseWeight, WEIGHT_RANGE_ERROR } from '@/lib/weight'

type WeeklyWeightSheetProps = {
  onClose: () => void
  onIgnore: () => void
}

/**
 * Modal do botão roxo: registra o peso que falta nesta semana (ou ignora a
 * semana). O "índice de evolução" é a linha de peso da aba Evolução.
 */
export function WeeklyWeightSheet({ onClose, onIgnore }: WeeklyWeightSheetProps) {
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const saveWeight = useSaveWeight()
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null || saveWeight.isPending) return
    // O cache das pesagens recarrega: a meta de água e o botão se atualizam sozinhos.
    saveWeight.mutate(
      { weightKg: weight, existingLogId: null },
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
      title="Peso da semana"
      onClose={onClose}
      variant="center"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-body-md text-on-surface-variant">
          Você ainda não lançou seu peso nesta semana. Os pesos registrados toda semana
          servem para montar um <strong className="font-bold text-on-surface">índice de evolução</strong> pessoal,
          ajudando você a acompanhar seu progresso ao longo do tempo, além de ajustar sua meta diária de água.
        </p>
        <p className="flex items-start gap-2.5 rounded-2xl bg-tertiary-soft p-3 text-body-sm text-on-surface">
          <Lock className="mt-0.5 size-4 shrink-0 text-tertiary" aria-hidden />
          <span>
            <strong className="font-bold">100% privado:</strong> seu peso e seu índice de evolução ficam visíveis
            apenas para você. Seu parceiro não tem acesso a esses dados.
          </span>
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
          {/* Secundário em texto discreto: não compete com "Salvar peso". */}
          <button
            type="button"
            disabled={saveWeight.isPending}
            onClick={onIgnore}
            className="min-h-11 rounded-full px-4 font-display text-label-lg font-extrabold text-on-surface-variant underline-offset-4 hover:underline disabled:opacity-50"
          >
            Ignorar peso desta semana
          </button>
        </div>
      </form>
    </Sheet>
  )
}
