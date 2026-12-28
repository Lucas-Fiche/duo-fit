import { PARTNER_FILL, PROGRESS_FILL_DEPTH, PROGRESS_TRACK, ProgressGloss } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { PartnerColor } from '@/types/domain'

export type TugSide = { color: PartnerColor; points: number }

// Folga do brilho em volta do nó (raio de 10px + 2px de respiro), para ele não passar por baixo.
const KNOT_GAP_PX = 12

/** Anima junto as fatias, os brilhos e o nó quando o placar muda. */
const MOVE = 'duration-500 ease-out motion-reduce:transition-none'

/** % da corda do lado esquerdo: 50/50 no empate; senão proporcional, entre 15 e 85 (ninguém some). */
function tugLeftPercent(leftPoints: number, rightPoints: number) {
  const total = leftPoints + rightPoints
  if (total <= 0 || leftPoints === rightPoints) return 50
  return Math.min(85, Math.max(15, (leftPoints / total) * 100))
}

/**
 * Barra do cabo de guerra: uma cor de cada lado e o nó dourado, que anda para
 * o lado de quem lidera. Trilha, cores, relevo e brilho são os da Meta Cooperativa.
 */
export function TugBar({ left, right }: { left: TugSide; right: TugSide }) {
  const leftPercent = tugLeftPercent(left.points, right.points)
  const fill = cn('absolute inset-y-0 transition-[width]', MOVE, PROGRESS_FILL_DEPTH)

  return (
    <div className="relative">
      <div className={cn('relative', PROGRESS_TRACK)}>
        <span className={cn(fill, 'left-0', PARTNER_FILL[left.color])} style={{ width: `${leftPercent}%` }} />
        <span className={cn(fill, 'right-0', PARTNER_FILL[right.color])} style={{ width: `${100 - leftPercent}%` }} />
        {/* Um brilho por metade, parando antes do nó. */}
        <ProgressGloss to={leftPercent} insetEnd={KNOT_GAP_PX} className={cn('transition-[width]', MOVE)} />
        <ProgressGloss
          from={leftPercent}
          to={100}
          insetStart={KNOT_GAP_PX}
          className={cn('transition-[left,width]', MOVE)}
        />
      </div>
      {/* Nó da corda: fora da trilha (que recorta) para poder ser maior que ela. */}
      <span
        className={cn(
          'absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gold shadow-[inset_0_-2px_0_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.2)] transition-[left]',
          MOVE,
        )}
        style={{ left: `${leftPercent}%` }}
      >
        {/* Brilho do nó, no mesmo espírito do da barra. */}
        <span aria-hidden className="absolute top-[2px] left-1/2 h-1 w-2 -translate-x-1/2 rounded-full bg-white/60" />
      </span>
    </div>
  )
}
