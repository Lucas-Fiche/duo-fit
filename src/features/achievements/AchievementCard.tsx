import { cn } from '@/lib/cn'
import { formatDayMonth } from '@/lib/dates'
import type { AchievementItem } from '@/lib/achievements'
import { formatNumber } from '@/lib/format'
import { AchievementMedal } from './AchievementMedal'
import { MEDAL_TONES } from './medalStyles'

type AchievementCardProps = {
  item: AchievementItem
  timezone: string
  onSelect: () => void
}

/** Uma célula da grade do álbum: medalha, nome e data ou mini progresso. */
export function AchievementCard({ item, timezone, onSelect }: AchievementCardProps) {
  const { definition, mine } = item
  const unlocked = mine.times > 0
  const status = unlocked ? (mine.times > 1 ? `desbloqueada ${mine.times} vezes` : 'desbloqueada') : 'bloqueada'

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`${definition.name}: ${status}. Ver detalhes`}
      // Mesmo card tátil (branco, borda e base mais grossa) nos dois estados:
      // quem diferencia a bloqueada é o filtro cinza da medalha.
      className="press-3d flex w-full min-w-0 flex-col items-center gap-2 rounded-2xl border-2 border-stroke bg-surface-container-lowest px-1.5 pt-3 pb-3 text-center"
    >
      <AchievementMedal definition={definition} unlocked={unlocked} times={mine.times} />
      <span className="flex min-h-8 items-center">
        <span
          className={cn(
            'line-clamp-3 font-display text-[12px] leading-4 font-extrabold text-balance',
            unlocked ? 'text-on-surface' : 'text-on-surface-variant',
          )}
        >
          {definition.name}
        </span>
      </span>

      {mine.firstUnlockedAt ? (
        <span className="mt-auto text-[10.5px] leading-tight font-bold text-on-surface-variant">
          Desbloqueado
          <br />
          em <span className={MEDAL_TONES[definition.tone].text}>{formatDayMonth(mine.firstUnlockedAt, timezone)}</span>
        </span>
      ) : mine.target === null ? (
        <span className="mt-auto text-[10.5px] leading-tight font-bold text-on-surface-variant">
          Em outros
          <br />
          desafios
        </span>
      ) : (
        <span className="mt-auto flex w-full flex-col items-center gap-1 px-1">
          <span aria-hidden className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-highest">
            <span className="block h-full rounded-full bg-outline" style={{ width: `${Math.min(100, (mine.progress / mine.target) * 100)}%` }} />
          </span>
          <span className="text-[10.5px] leading-none font-bold text-on-surface-variant tabular-nums">
            {formatNumber(mine.progress)}/{formatNumber(mine.target)}
          </span>
        </span>
      )}
    </button>
  )
}
