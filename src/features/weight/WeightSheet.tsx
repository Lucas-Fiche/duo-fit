import { Droplet, History } from 'lucide-react'
import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { GoalArt } from '@/components/brand/GoalArt'
import { Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { formatLiters, waterGoalFromLogs } from '@/constants/water'
import { useHasWaterActivity, useSaveWeight } from '@/hooks/useEvolution'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { showToast } from '@/lib/toast'
import { parseWeight, WEIGHT_RANGE_ERROR } from '@/lib/weight'
import { formatWeight } from './formatWeight'
import { PrivateWeightNote } from './PrivateWeightNote'
import { useHiddenWeight } from './useHiddenWeight'
import { useWeekWeight } from './useWeekWeight'

type InfoTileProps = {
  icon: ReactNode
  label: string
  /** null enquanto não há um peso válido digitado. */
  value: string | null
  className: string
}

/** Quadradinho de apoio abaixo do campo: rótulo em cima, valor embaixo. */
function InfoTile({ icon, label, value, className }: InfoTileProps) {
  return (
    <div className={cn('flex grow flex-col gap-0.5 rounded-md border-2 px-2.5 py-2', className)}>
      <span className="flex items-center gap-1 text-body-sm whitespace-nowrap">
        {icon} {label}
      </span>
      {value ? (
        <strong className="tabular font-display text-title-md font-extrabold">{value}</strong>
      ) : (
        <span className="text-body-sm leading-[22px] opacity-80">Digite o peso</span>
      )}
    </div>
  )
}

type WeightSheetProps = {
  onClose: () => void
  /** Só no botão roxo da Home: mostra "Ignorar peso desta semana". */
  onIgnore?: () => void
}

/**
 * Modal "Peso da semana N", o mesmo na Home, no Perfil e na Evolução.
 * Abra só com as pesagens já carregadas: o peso da semana é o valor inicial.
 */
export function WeightSheet({ onClose, onIgnore }: WeightSheetProps) {
  const formId = useId()
  const { weekNumber, currentLog, previousLog } = useWeekWeight()
  const [hideValues] = useHiddenWeight()
  const hasWater = useHasWaterActivity()
  const saveWeight = useSaveWeight()
  const [value, setValue] = useState(currentLog ? String(currentLog.weight_kg).replace('.', ',') : '')
  const [touched, setTouched] = useState(false)
  const weight = parseWeight(value)

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setTouched(true)
    if (weight === null || saveWeight.isPending) return
    // O cache das pesagens recarrega: a meta de água e o botão roxo se atualizam sozinhos.
    saveWeight.mutate(
      { weightKg: weight, existingLogId: currentLog?.id ?? null },
      {
        onSuccess: () => {
          onClose()
          showToast(saveWeight.alsoInOther ? 'Peso salvo nos dois desafios' : 'Peso salvo')
        },
      },
    )
  }

  return (
    <Sheet
      title={`Peso da semana ${weekNumber}`}
      description={
        hasWater
          ? 'Entra no seu índice de evolução e ajusta sua meta de água.'
          : 'Entra no seu índice de evolução, só com os seus pesos.'
      }
      hero={<GoalArt goal="weight" className="w-36" />}
      onClose={onClose}
      variant="center"
      // Botão no rodapé fixo: o teclado numérico do iPhone não tem "Enter", então ele precisa estar sempre à vista.
      footer={
        <div className="flex flex-col gap-2">
          <ErrorMessage message={saveWeight.error ? getErrorMessage(saveWeight.error) : null} />
          <Button type="submit" form={formId} fullWidth isLoading={saveWeight.isPending}>
            Salvar peso
          </Button>
          {onIgnore && (
            // Secundário em texto discreto: não compete com "Salvar peso".
            <button
              type="button"
              disabled={saveWeight.isPending}
              onClick={onIgnore}
              className="min-h-11 rounded-full px-4 font-display text-label-lg font-extrabold text-on-surface-variant underline-offset-4 hover:underline disabled:opacity-50"
            >
              Ignorar peso desta semana
            </button>
          )}
        </div>
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextField
          large
          label="Peso (kg)"
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,0"
          maxLength={6}
          value={value}
          // Só números, vírgula e ponto: letras coladas por engano nem entram.
          onChange={(event) => setValue(event.target.value.replace(/[^\d.,]/g, ''))}
          error={touched && weight === null ? WEIGHT_RANGE_ERROR : undefined}
          trailing={
            <span className="font-display text-headline-md" aria-hidden>
              kg
            </span>
          }
        />

        {(previousLog || hasWater) && (
          <div className="flex gap-2.5">
            {previousLog && (
              <InfoTile
                icon={<History className="size-3.5 shrink-0" aria-hidden />}
                label={`Semana ${previousLog.week_number}`}
                value={formatWeight(previousLog.weight_kg, hideValues)}
                className="border-stroke bg-surface-container-low text-on-surface-variant"
              />
            )}
            {hasWater && (
              // Acompanha a digitação: mostra na hora a meta que este peso vai dar.
              <InfoTile
                icon={<Droplet className="size-3.5 shrink-0" aria-hidden />}
                label="Meta de água"
                value={weight === null ? null : `${formatLiters(waterGoalFromLogs([{ weight_kg: weight }]))} / dia`}
                className="border-water-line bg-water-soft text-on-water-container"
              />
            )}
          </div>
        )}

        <PrivateWeightNote />
      </form>
    </Sheet>
  )
}
