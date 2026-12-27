import { CircleCheck, Pencil } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { formatNumber } from '@/constants/activities'
import { settingsToActivities } from '@/constants/activityCatalog'
import { cn } from '@/lib/cn'
import { GOAL_INTENSITIES, MAX_COOP_GOAL, suggestCoopGoal, type GoalIntensity } from '@/lib/coopGoal'
import { coopGoalInputError } from './draftValidation'
import { getDraftCoopGoal, type ChallengeDraft } from './useChallengeDraft'

type Props = {
  draft: ChallengeDraft
  onChange: (patch: Partial<ChallengeDraft>) => void
  /** Erro da tentativa de criar (ex.: meta personalizada vazia). */
  error?: string
}

/**
 * Meta do casal por intensidade (Leve / Equilibrado / Intenso). Os valores
 * são calculados a cada render a partir da duração e do catálogo, então
 * mudam sozinhos quando o casal edita essas partes. "Personalizar" troca
 * para um número digitado, que não é mais recalculado.
 */
export function CoopGoalSelector({ draft, onChange, error }: Props) {
  const isCustom = draft.coopGoalMode === 'custom'
  const customRef = useRef<HTMLDivElement>(null)
  const justOpened = useRef(false)

  // Ao digitar, 0 e valores acima do teto já mostram o erro embaixo do campo;
  // o "vazio" só vira erro ao tentar criar (vem em `error`).
  const inputError = isCustom
    ? (coopGoalInputError(draft.customCoopGoalInput, { onSubmit: false }) ?? error)
    : undefined

  function selectIntensity(intensity: GoalIntensity) {
    onChange({ coopGoalMode: intensity })
  }

  // Tocou em "Personalizar": mostra o quadro inteiro. O foco vai para ele, e não
  // para o número, porque focar o campo abriria o teclado do celular por cima.
  // Voltar a esta etapa com a meta já personalizada não rola a tela (justOpened).
  useEffect(() => {
    if (!isCustom || !justOpened.current) return
    justOpened.current = false
    customRef.current?.focus({ preventScroll: true })
    customRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [isCustom])

  function openCustom() {
    justOpened.current = true
    // Começa do valor que está valendo agora (o da intensidade marcada),
    // e não de um valor personalizado antigo, para o casal só ajustar.
    onChange({ coopGoalMode: 'custom', customCoopGoalInput: String(getDraftCoopGoal(draft)) })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-0.5">
        <h3 className="font-display text-title-md tracking-tight text-on-surface">Meta de pontos do casal</h3>
        <p className="text-body-sm text-on-surface-variant">
          Calculada pela duração e pelos pontos das categorias. Muda sozinha se vocês editarem essas partes.
        </p>
      </div>

      <div role="radiogroup" aria-label="Intensidade da meta do casal" className="flex flex-col gap-2">
        {GOAL_INTENSITIES.map((intensity) => {
          const selected = draft.coopGoalMode === intensity.id
          return (
            <button
              key={intensity.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => selectIntensity(intensity.id)}
              className={cn(
                'flex items-center gap-3 rounded-md border-2 border-b-4 px-3 py-2.5 text-left',
                'transition-[background-color,border-color,transform] duration-[120ms] active:scale-[0.99]',
                selected ? 'border-tertiary bg-tertiary-soft' : 'border-stroke bg-surface-container-lowest',
              )}
            >
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-1.5 font-display text-title-md tracking-tight text-on-surface">
                  {intensity.label}
                  {selected && <CircleCheck className="size-4 text-tertiary" aria-hidden />}
                </span>
                <span className="text-body-sm text-on-surface-variant">{intensity.subtitle}</span>
              </div>
              <span className="tabular shrink-0 font-display text-headline-md font-extrabold text-tertiary">
                {formatNumber(
                  suggestCoopGoal(settingsToActivities(draft.categories), draft.durationDays, intensity.id),
                )}
                <span className="ml-1 text-label-sm font-extrabold text-on-surface-variant">pts</span>
              </span>
            </button>
          )
        })}
      </div>

      {isCustom ? (
        // scroll-mt/mb: a rolagem desconta o cabeçalho e o botão "Criar Desafio", que são fixos.
        <div
          ref={customRef}
          tabIndex={-1}
          role="group"
          aria-label="Meta personalizada"
          className="flex scroll-mt-40 scroll-mb-32 flex-col gap-1 outline-none"
        >
          <div
            className={cn(
              'flex items-center justify-between gap-3 rounded-md border-2 border-b-4 bg-tertiary-soft px-3 py-2',
              inputError ? 'border-error' : 'border-tertiary',
            )}
          >
            <label htmlFor="coop-goal" className="font-display text-title-md tracking-tight text-on-tertiary-container">
              Valor personalizado
            </label>
            <div className="flex items-center gap-2">
              <input
                id="coop-goal"
                type="number"
                inputMode="numeric"
                min={1}
                max={MAX_COOP_GOAL}
                step={1}
                value={draft.customCoopGoalInput}
                aria-invalid={Boolean(inputError)}
                aria-describedby="coop-goal-message"
                onChange={(e) => onChange({ customCoopGoalInput: e.target.value })}
                className="tabular h-11 w-24 rounded-md border-2 border-tertiary-line bg-surface-container-lowest text-center font-display text-input font-extrabold text-tertiary outline-none focus:border-tertiary aria-[invalid=true]:border-error"
              />
              <span className="text-body-sm text-on-surface-variant">pts</span>
            </div>
          </div>
          {/* Limite sempre à vista; com erro, a mensagem ocupa o mesmo lugar (ligada ao campo). */}
          <p
            id="coop-goal-message"
            className={cn('text-body-sm', inputError ? 'text-error' : 'text-on-surface-variant')}
          >
            {inputError ?? `De 1 a ${formatNumber(MAX_COOP_GOAL)} pontos.`}
          </p>
          <p className="text-body-sm text-on-surface-variant">
            Toque numa intensidade para voltar ao cálculo automático.
          </p>
        </div>
      ) : (
        <button
          type="button"
          onClick={openCustom}
          className="inline-flex items-center gap-1.5 self-start font-display text-label-lg font-extrabold text-tertiary hover:underline"
        >
          <Pencil className="size-3.5" aria-hidden />
          Personalizar valor manualmente
        </button>
      )}
    </div>
  )
}
