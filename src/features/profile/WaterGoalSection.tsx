import { Droplet, Lock } from 'lucide-react'
import { useNavigate } from 'react-router'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useHasWaterActivity, useMyWaterGoal } from '@/hooks/useDiary'
import { getCurrentWeek, getTotalWeeks } from '@/lib/challengeTiming'
import { useHiddenWeight } from '@/features/diary/evolution/useHiddenWeight'
import { WeightBanner } from '@/features/diary/evolution/WeightBanner'

/** Linha "Sua meta de água: 2,5 L por dia" + de onde ela vem. */
function GoalLine({ goalMl, detail }: { goalMl: number; detail: string }) {
  return (
    <p className="flex flex-col gap-0.5 rounded-md border-2 border-water-line bg-water-container px-3 py-2.5">
      <span className="tabular font-display text-title-md font-extrabold text-on-water-container">
        Sua meta de água: {formatLiters(goalMl)} por dia
      </span>
      <span className="text-body-sm text-on-water-container">{detail}</span>
    </p>
  )
}

/**
 * "Meta de Hidratação 💧" no Editar Perfil. A meta não é escolhida à mão:
 * vem da pesagem semanal (peso × 35 ml). O mesmo banner da Evolução leva
 * direto para a pesagem; sem peso (ou sem pesagem no desafio), 2 L.
 */
export function WaterGoalSection() {
  const { challenge } = useChallenge()
  const navigate = useNavigate()
  const timing = useChallengeTiming()
  const [hideValues] = useHiddenWeight()
  const hasWater = useHasWaterActivity()
  const { goalMl, lastLog, isLoading } = useMyWaterGoal()

  if (!hasWater) return null

  const isOver = timing.today > challenge.end_date
  const currentWeek = Math.min(getCurrentWeek(challenge, timing.today), getTotalWeeks(challenge))
  const currentLog = lastLog?.week_number === currentWeek ? lastLog : null

  return (
    <section aria-labelledby="water-goal-title" className="flex flex-col gap-3 border-t-2 border-stroke pt-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-water-container text-water">
          <Droplet className="size-5" aria-hidden />
        </span>
        <span className="flex flex-col">
          <h3 id="water-goal-title" className="font-display text-title-md tracking-tight text-on-surface">
            Meta de Hidratação 💧
          </h3>
          <span className="text-body-sm text-on-surface-variant">
            {challenge.weekly_weight_enabled
              ? 'Calculada pelo seu peso: peso × 35 ml por dia.'
              : 'Quanto você precisa beber por dia para pontuar.'}
          </span>
        </span>
      </div>

      {!challenge.weekly_weight_enabled ? (
        <GoalLine goalMl={goalMl} detail="Meta padrão: este desafio não tem pesagem semanal." />
      ) : isLoading ? null : (
        <>
          {!isOver && (
            <WeightBanner
              weekNumber={currentWeek}
              currentLog={currentLog}
              hideValues={hideValues}
              onOpen={() => navigate('/diario?aba=evolucao&peso=1')}
            />
          )}
          <GoalLine
            goalMl={goalMl}
            detail={
              lastLog
                ? `Pela sua pesagem da semana ${lastLog.week_number}. Atualiza a cada nova pesagem.`
                : 'Meta padrão até você registrar seu peso.'
            }
          />
          <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
            <Lock className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              <strong className="font-extrabold">Privado</strong> — apenas você vê seu peso.
            </span>
          </p>
        </>
      )}
    </section>
  )
}
