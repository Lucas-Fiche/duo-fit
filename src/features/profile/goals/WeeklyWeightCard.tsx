import { Pencil, Scale } from 'lucide-react'
import { Button } from '@/components/ui'
import { formatWeight } from '@/features/weight/formatWeight'
import { PrivateWeightNote } from '@/features/weight/PrivateWeightNote'
import { useHiddenWeight } from '@/features/weight/useHiddenWeight'
import { useWeekWeight } from '@/features/weight/useWeekWeight'
import { GoalCard } from './GoalCard'

/** Pesagem da semana: convida a registrar ou mostra o peso, com "Editar peso". */
export function WeeklyWeightCard({ onRegister }: { onRegister: () => void }) {
  const { weekNumber, currentLog, previousLog } = useWeekWeight()
  // Respeita o olho da Evolução: peso escondido lá também fica escondido aqui.
  const [hideValues] = useHiddenWeight()

  return (
    <GoalCard
      goal="weight"
      icon={Scale}
      label="Peso Semanal"
      status={
        currentLog
          ? { text: `Semana ${weekNumber} • Registrado`, tone: 'done' }
          : { text: `Semana ${weekNumber} • Pendente`, tone: 'pending' }
      }
      title={currentLog ? 'Seu Peso da Semana' : 'Registrar Peso Semanal'}
      footer={
        <>
          <Button variant={currentLog ? 'tonal' : 'primary'} fullWidth onClick={onRegister}>
            {currentLog ? (
              <>
                <Pencil className="size-4" aria-hidden /> Editar peso
              </>
            ) : (
              <>
                <Scale className="size-5" aria-hidden /> Registrar peso
              </>
            )}
          </Button>
          <PrivateWeightNote />
        </>
      }
    >
      {currentLog ? (
        <strong className="tabular font-display text-display-md text-on-surface">
          {formatWeight(currentLog.weight_kg, hideValues)}
        </strong>
      ) : (
        <p className="text-body-md text-on-surface-variant">
          Acompanhe sua evolução e registre seu progresso ao longo do desafio.
        </p>
      )}
      <p className="text-body-sm text-on-surface-variant">
        {previousLog
          ? `${currentLog ? 'Anterior' : 'Último registro'}: ${formatWeight(previousLog.weight_kg, hideValues)} (semana ${previousLog.week_number})`
          : currentLog
            ? 'Seu primeiro registro no desafio.'
            : 'Nenhum peso registrado ainda.'}
      </p>
    </GoalCard>
  )
}
