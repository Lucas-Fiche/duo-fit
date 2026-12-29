import { formatLiters, waterGoalFromLogs } from '@/constants/water'
import { cn } from '@/lib/cn'
import { WaterDropGauge } from './WaterDropGauge'

/**
 * Meta de água que o peso digitado vai dar, na hora. `weightKg` nulo = ainda não há um
 * peso válido: mostra a dica e a gota enchendo e esvaziando.
 */
export function WaterGoalTile({ weightKg }: { weightKg: number | null }) {
  const waiting = weightKg === null
  return (
    <div className="flex min-w-0 grow-[99] basis-44 items-center justify-between gap-3 rounded-md border-2 border-water-line bg-water-soft py-2 pr-3 pl-2.5 text-on-water-container">
      <div className="flex min-w-0 flex-col">
        <span className="text-body-sm">Meta de água</span>
        {/* Dica e valor no mesmo lugar: a dica só fica invisível, e o modal não muda de altura ao digitar. */}
        <div className="grid items-start *:col-start-1 *:row-start-1">
          <span className={cn('text-body-sm text-balance', !waiting && 'invisible')}>
            Digite o peso para calcular automaticamente
          </span>
          {!waiting && (
            <strong className="tabular font-display text-headline-md leading-6">
              {formatLiters(waterGoalFromLogs([{ weight_kg: weightKg }]))} / dia
            </strong>
          )}
        </div>
      </div>
      <WaterDropGauge waiting={waiting} className="h-10 shrink-0" />
    </div>
  )
}
