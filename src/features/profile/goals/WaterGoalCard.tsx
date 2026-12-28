import { Droplet } from 'lucide-react'
import { Button } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useMyWaterGoal } from '@/hooks/useEvolution'
import { useWeekWeight } from '@/features/weight/useWeekWeight'
import { GoalCard } from './GoalCard'

/**
 * Meta de água. Ninguém a escolhe à mão: ela vem do peso (peso × 35 ml), por
 * isso "Definir meta de água" abre a pesagem. Com uma pesagem feita, o card só
 * mostra a meta: quem atualiza o peso é o card de baixo.
 */
export function WaterGoalCard({ onRegister }: { onRegister: () => void }) {
  const { challenge } = useChallenge()
  const { goalMl, lastLog } = useMyWaterGoal()
  const { weekNumber, isOver } = useWeekWeight()
  const canDefine = challenge.weekly_weight_enabled && !lastLog && !isOver

  function description() {
    if (canDefine) return 'Ela é calculada pelo seu peso, para manter o corpo hidratado e ativo nos treinos.'
    if (!lastLog) return 'Neste desafio, a meta diária é a mesma para todos.'
    const source = `Calculada pelo seu peso da semana ${lastLog.week_number}.`
    return isOver || lastLog.week_number === weekNumber
      ? source
      : `${source} Registre o da semana ${weekNumber} para atualizar.`
  }

  return (
    <GoalCard
      goal="water"
      icon={Droplet}
      label="Meta de Hidratação"
      status={{ text: 'Diária', tone: 'neutral' }}
      title={canDefine ? 'Definir Meta de Água' : 'Sua Meta de Água'}
      footer={
        canDefine && (
          <Button variant="water" fullWidth onClick={onRegister}>
            <Droplet className="size-5" aria-hidden /> Definir meta de água
          </Button>
        )
      }
    >
      <p className="text-body-md text-on-surface-variant">{description()}</p>
      <p className="tabular flex flex-wrap items-center gap-x-1.5 rounded-md border-2 border-water-line bg-water-container px-3 py-1.5 text-body-sm text-on-water-container">
        {lastLog ? 'Meta atual:' : 'Meta padrão:'}
        <strong className="font-display text-title-md font-extrabold whitespace-nowrap">{formatLiters(goalMl)} / dia</strong>
      </p>
    </GoalCard>
  )
}
