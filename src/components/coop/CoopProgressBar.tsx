import { Check } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'

export type CoopSegment = {
  key: string
  label: string
  points: number
  /** Classe de fundo da fatia e da bolinha da legenda (ex.: 'bg-coral-accent'). */
  color: string
}

type Props = {
  segments: CoopSegment[]
  goal: number
  reward?: { emoji: string; title: string }
}

const CHECKPOINTS = [25, 50, 75]
/** Largura mínima de uma fatia com pontos, para 1–2% não sumirem. */
const MIN_SEGMENT_PX = 6

/**
 * Barra da meta do casal dividida por quem somou os pontos (parceiro A,
 * parceiro B e bônus de Treino Junto), com marcos em 25/50/75% e o
 * prêmio na linha de chegada. A legenda abaixo dá nome e valor a cada
 * fatia, então a cor nunca é a única pista.
 */
export function CoopProgressBar({ segments, goal, reward }: Props) {
  const total = segments.reduce((sum, segment) => sum + segment.points, 0)
  const reached = goal > 0 && total >= goal
  const percent = goal > 0 ? Math.min(100, (total / goal) * 100) : 0
  // Passou da meta? As fatias viram proporções do total (barra cheia, sem estourar).
  const base = Math.max(goal, total)
  const visible = segments.filter((segment) => segment.points > 0)

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div
            role="progressbar"
            aria-label="Progresso da meta do casal"
            aria-valuemin={0}
            aria-valuemax={goal}
            aria-valuenow={Math.min(total, goal)}
            aria-valuetext={`${formatNumber(total)} de ${formatNumber(goal)} pontos (${Math.floor(percent)}%)`}
            className="h-3 overflow-hidden rounded-full bg-surface-container-high"
          >
            <div className="flex h-full">
              {visible.map((segment, index) => (
                <div
                  key={segment.key}
                  className={cn(
                    'h-full shrink transition-[flex-basis] duration-[240ms] ease-enter',
                    segment.color,
                    // Fio de 2px na cor do card entre as fatias.
                    index > 0 && 'border-l-2 border-surface-container-lowest',
                    index === visible.length - 1 && 'rounded-r-full',
                  )}
                  style={{ flexBasis: `${(segment.points / base) * 100}%`, minWidth: MIN_SEGMENT_PX }}
                />
              ))}
            </div>
          </div>

          {/* Marcos de 25/50/75% logo abaixo da trilha: acendem (roxo) quando
              ultrapassados. Ficam fora da barra para não parecerem fatias. */}
          <div aria-hidden className="relative h-1.5">
            {CHECKPOINTS.map((mark) => (
              <span
                key={mark}
                className={cn(
                  'absolute top-0 size-1.5 -translate-x-1/2 rounded-full transition-colors duration-[240ms]',
                  percent >= mark ? 'bg-tertiary' : 'bg-on-surface-variant/25',
                )}
                style={{ left: `${mark}%` }}
              />
            ))}
          </div>
        </div>

        {reward && (
          <span
            title={reward.title}
            className={cn(
              'relative inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[20px] leading-none transition',
              reached
                ? 'bg-tertiary-container shadow-card ring-2 ring-tertiary'
                : 'border-2 border-dashed border-tertiary/40 bg-surface-container-lowest',
            )}
          >
            <span aria-hidden>{reward.emoji}</span>
            {reached && (
              <span className="absolute -right-1 -bottom-1 inline-flex size-4 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
                <Check className="size-3" aria-hidden />
              </span>
            )}
          </span>
        )}
      </div>

      <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label="Pontos por origem">
        {segments.map((segment) => (
          <li key={segment.key} className="inline-flex items-center gap-1.5 text-label-sm text-on-surface-variant">
            <span aria-hidden className={cn('size-2 rounded-full', segment.color)} />
            {segment.label}
            <span className="tabular font-display font-bold text-on-surface">{formatNumber(segment.points)} pts</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
