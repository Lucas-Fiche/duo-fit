import { Droplet, Lock, Pencil, Scale } from 'lucide-react'
import { useNavigate } from 'react-router'
import { buttonClasses, Skeleton } from '@/components/ui'
import { formatLiters } from '@/constants/water'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useHasWaterActivity, useMyWaterGoal } from '@/hooks/useDiary'
import { getCurrentWeek, getTotalWeeks } from '@/lib/challengeTiming'

/** Abre o modal "Peso da semana" na Evolução do Diário. */
const WEIGHT_PATH = '/diario?aba=evolucao&peso=1'

/** "💧 Meta diária: 3,5 L" em destaque. */
function GoalTitle({ goalMl, suffix }: { goalMl: number; suffix?: string }) {
  return (
    <p className="tabular font-display text-title-md font-extrabold text-on-water-container">
      💧 Meta diária: {formatLiters(goalMl)}
      {suffix && <span className="font-body text-body-sm font-normal"> {suffix}</span>}
    </p>
  )
}

/**
 * Meta de Hidratação no Editar Perfil, num bloco só que muda conforme o caso:
 * - desafio sem pesagem semanal → meta padrão de 2 L;
 * - pesagem da semana feita → a meta calculada + "Editar peso" discreto;
 * - falta a pesagem da semana → aviso + botão "Registrar peso".
 * A meta nunca é escolhida à mão: vem do peso (peso × 35 ml).
 * Só aparece se o desafio tem a atividade de água.
 */
export function WaterGoalSection() {
  const { challenge } = useChallenge()
  const navigate = useNavigate()
  const timing = useChallengeTiming()
  const hasWater = useHasWaterActivity()
  const { goalMl, lastLog, isLoading } = useMyWaterGoal()

  if (!hasWater) return null

  const isOver = timing.today > challenge.end_date
  const currentWeek = Math.min(getCurrentWeek(challenge, timing.today), getTotalWeeks(challenge))
  const weighedThisWeek = lastLog?.week_number === currentWeek

  function content() {
    if (!challenge.weekly_weight_enabled) return <GoalTitle goalMl={goalMl} suffix="(meta padrão)" />
    if (isLoading) return <Skeleton className="h-12" />

    // Pesagem da semana feita (ou desafio encerrado): só a meta, com o atalho discreto para o peso.
    if (weighedThisWeek || isOver) {
      return (
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col">
            <GoalTitle goalMl={goalMl} suffix={lastLog ? undefined : '(meta padrão)'} />
            {lastLog && (
              <span className="text-body-sm text-on-water-container">
                Pela pesagem da semana {lastLog.week_number}.
              </span>
            )}
          </div>
          {!isOver && (
            <button
              type="button"
              onClick={() => navigate(WEIGHT_PATH)}
              className="inline-flex shrink-0 items-center gap-1 font-display text-label-lg font-extrabold text-water underline-offset-2 hover:underline"
            >
              <Pencil className="size-3.5" aria-hidden /> Editar peso
            </button>
          )}
        </div>
      )
    }

    return (
      <div className="flex flex-col gap-3">
        <p className="flex items-start gap-2.5 text-body-sm text-on-water-container">
          <Scale className="mt-0.5 size-4 shrink-0" aria-hidden />
          <span>
            <strong className="font-extrabold">Registre seu peso da semana {currentWeek}.</strong> Sua meta de água é
            calculada automaticamente a partir dele (hoje: {formatLiters(goalMl)} por dia).
          </span>
        </p>
        <button
          type="button"
          onClick={() => navigate(WEIGHT_PATH)}
          className={buttonClasses({ variant: 'tonal', size: 'md', fullWidth: true })}
        >
          <Scale className="size-4" aria-hidden /> Registrar peso
        </button>
        <p className="flex items-center gap-1.5 text-body-sm text-on-water-container">
          <Lock className="size-3.5 shrink-0" aria-hidden /> Só você vê o seu peso.
        </p>
      </div>
    )
  }

  return (
    <section aria-labelledby="water-goal-title" className="flex flex-col gap-3 border-t-2 border-stroke pt-4">
      <h3
        id="water-goal-title"
        className="flex items-center gap-2 font-display text-title-md tracking-tight text-on-surface"
      >
        <Droplet className="size-5 text-water" aria-hidden /> Meta de Hidratação
      </h3>
      <div className="rounded-2xl border-2 border-water-line bg-water-container px-4 py-3">{content()}</div>
    </section>
  )
}
