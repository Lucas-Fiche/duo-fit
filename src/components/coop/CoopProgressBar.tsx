import { Check } from 'lucide-react'
import { formatNumber } from '@/constants/activities'
import { RewardArt } from '@/components/reward/RewardArt'
import { ProgressGloss } from '@/components/ui/ProgressGloss'
import { PROGRESS_FILL_DEPTH, PROGRESS_TRACK } from '@/components/ui/progressStyles'
import { cn } from '@/lib/cn'

export type CoopSegment = {
  key: string
  label: string
  /** Nome curto para a legenda enxuta da Home (ex.: "Bônus" em vez de "Bônus Juntos"). */
  shortLabel?: string
  points: number
  /** Classe de fundo da fatia e da bolinha da legenda (ex.: 'bg-coral-accent'). */
  color: string
}

type Props = {
  segments: CoopSegment[]
  goal: number
  reward?: { emoji: string; title: string }
  /**
   * Versão enxuta (Home): sem os marcos de 25/50/75% e com a legenda menor.
   * O prêmio fica no rodapé do card, então não passe `reward` junto.
   */
  compact?: boolean
}

const CHECKPOINTS = [25, 50, 75]
/** Largura mínima de uma fatia com pontos, para 1–2% não sumirem. */
const MIN_SEGMENT_PX = 6
/** Abaixo disso o brilho ficaria só um ponto; melhor não mostrar. */
const GLOSS_MIN_PERCENT = 8

/**
 * Barra da meta do casal dividida por quem somou os pontos (parceiro A,
 * parceiro B e bônus de Treino Junto), com marcos em 25/50/75% e o
 * prêmio na linha de chegada. A legenda abaixo dá nome e valor a cada
 * fatia, então a cor nunca é a única pista.
 */
export function CoopProgressBar({ segments, goal, reward, compact }: Props) {
  const total = segments.reduce((sum, segment) => sum + segment.points, 0)
  const reached = goal > 0 && total >= goal
  const percent = goal > 0 ? Math.min(100, (total / goal) * 100) : 0
  // Passou da meta? As fatias viram proporções do total (barra cheia, sem estourar).
  const base = Math.max(goal, total)
  const visible = segments.filter((segment) => segment.points > 0)
  // Quanto da trilha está preenchido (0–100), para o brilho acompanhar.
  const filledPercent = Math.min(100, (total / base) * 100) || 0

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
            className={cn('relative', PROGRESS_TRACK)}
          >
            <div className="flex h-full">
              {visible.map((segment, index) => (
                <div
                  key={segment.key}
                  className={cn(
                    'h-full shrink transition-[flex-basis] duration-[240ms] ease-enter',
                    segment.color,
                    PROGRESS_FILL_DEPTH,
                    // Fio de 2px na cor do card entre as fatias.
                    index > 0 && 'border-l-2 border-surface-container-lowest',
                    index === visible.length - 1 && 'rounded-r-full',
                  )}
                  style={{ flexBasis: `${(segment.points / base) * 100}%`, minWidth: MIN_SEGMENT_PX }}
                />
              ))}
            </div>
            {/* Brilho no topo do trecho preenchido, só com fatias largas o bastante. */}
            {filledPercent >= GLOSS_MIN_PERCENT && <ProgressGloss to={filledPercent} />}
          </div>

          {/* Marcos de 25/50/75% logo abaixo da trilha: acendem (roxo) quando
              ultrapassados. Ficam fora da barra para não parecerem fatias. */}
          {!compact && (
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
          )}
        </div>

        {reward && (
          <span
            title={reward.title}
            className={cn(
              'relative inline-flex size-14 shrink-0 items-center justify-center rounded-full transition',
              reached
                ? 'bg-tertiary-container ring-2 ring-tertiary'
                : 'border-2 border-dashed border-tertiary/40 bg-surface-container-lowest',
            )}
          >
            <RewardArt emoji={reward.emoji} className="size-10" />
            {reached && (
              <span className="absolute -right-0.5 -bottom-0.5 inline-flex size-5 items-center justify-center rounded-full bg-tertiary text-on-tertiary">
                <Check className="size-3" aria-hidden />
              </span>
            )}
          </span>
        )}
      </div>

      <ul className={cn('flex flex-wrap gap-y-1', compact ? 'gap-x-2.5' : 'gap-x-3')} aria-label="Pontos por origem">
        {segments.map((segment) => (
          <li
            key={segment.key}
            className={cn(
              'inline-flex items-center gap-1.5 text-on-surface-variant',
              compact ? 'text-xs' : 'text-label-sm',
            )}
          >
            {/* A bolinha liga o nome à cor da fatia (a cor nunca é a única pista). */}
            <span aria-hidden className={cn('rounded-full', compact ? 'size-1.5' : 'size-2', segment.color)} />
            {compact ? (segment.shortLabel ?? segment.label) : segment.label}
            <span
              className={cn(
                'tabular font-display font-extrabold',
                compact ? 'text-on-surface-variant' : 'text-on-surface',
              )}
            >
              {formatNumber(segment.points)} pts
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
