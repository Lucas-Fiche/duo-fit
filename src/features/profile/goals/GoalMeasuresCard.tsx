import { Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import { GoalArt } from '@/components/brand/GoalArt'
import { buttonClasses, Card } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import { formatWeight } from '@/features/weight/formatWeight'
import { useHiddenWeight } from '@/features/weight/useHiddenWeight'
import type { WeightLog } from '@/types/domain'

type GoalMeasuresCardProps = {
  /** Meta diária de água. null = o desafio não tem a atividade. */
  waterGoalMl: number | null
  /** Última pesagem. null = desafio sem pesagem semanal. */
  weightLog: WeightLog | null
  /** Só com o peso desta semana já registrado: os de antes não mudam mais. */
  onEditWeight?: () => void
}

/** Card com as medidas já definidas: meta de água e peso, uma por linha. */
export function GoalMeasuresCard({ waterGoalMl, weightLog, onEditWeight }: GoalMeasuresCardProps) {
  // Respeita o olho da Evolução: peso escondido lá também fica escondido aqui.
  const [hideValues] = useHiddenWeight()

  return (
    <Card className="flex flex-col gap-3 py-3">
      {waterGoalMl !== null && (
        <Measure goal="water" label="Meta de água" value={`${formatLiters(waterGoalMl)} / dia`} />
      )}
      {waterGoalMl !== null && weightLog && <hr className="border-t-2 border-stroke" />}
      {weightLog && (
        <Measure
          goal="weight"
          label={`Peso da semana ${weightLog.week_number}`}
          value={formatWeight(weightLog.weight_kg, hideValues)}
        >
          {onEditWeight && (
            <button
              type="button"
              aria-label="Editar peso"
              onClick={onEditWeight}
              className={buttonClasses({ variant: 'outline', size: 'sm' })}
            >
              <Pencil className="size-3.5" aria-hidden /> Editar
            </button>
          )}
        </Measure>
      )}
    </Card>
  )
}

type MeasureProps = {
  goal: 'water' | 'weight'
  label: string
  value: string
  /** Ação à direita. */
  children?: ReactNode
}

function Measure({ goal, label, value, children }: MeasureProps) {
  return (
    <div className="flex items-center gap-2 min-[360px]:gap-3">
      {/* Coluna de largura fixa: os textos das duas linhas começam no mesmo ponto. Menor em tela estreita, para o rótulo caber numa linha. */}
      <span className="flex w-9 shrink-0 justify-center min-[360px]:w-12">
        <GoalArt goal={goal} className={goal === 'water' ? 'w-2/3' : 'w-full'} />
      </span>
      <p className="flex min-w-0 flex-1 flex-col">
        <span className="text-body-sm text-on-surface-variant">{label}</span>
        <strong className="tabular font-display text-title-md font-extrabold text-on-surface">{value}</strong>
      </p>
      {children}
    </div>
  )
}
