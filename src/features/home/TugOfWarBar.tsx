import type { CSSProperties } from 'react'
import tugLeftUrl from '@/assets/brand/tug-left.webp'
import tugRightUrl from '@/assets/brand/tug-right.webp'
import { formatNumber } from '@/constants/activities'
import { PARTNER_FILL, PROGRESS_FILL_DEPTH, PROGRESS_TRACK, ProgressGloss } from '@/components/ui'
import { cn } from '@/lib/cn'
import type { PartnerColor } from '@/types/domain'

type Side = { name: string; color: PartnerColor; points: number }

type Props = { left: Side; right: Side }

/**
 * As imagens vêm prontas para um lado: a capivara turquesa puxa para a
 * esquerda e a coral para a direita. Quando a cor cai no outro lado (ex.:
 * a coral à esquerda), a imagem é espelhada e continua puxando para fora.
 */
const CAPYBARA: Record<PartnerColor, { src: string; naturalSide: 'left' | 'right' }> = {
  teal: { src: tugLeftUrl, naturalSide: 'left' },
  coral: { src: tugRightUrl, naturalSide: 'right' },
}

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

/** Cabo de guerra na base do placar: o nó dourado anda para o lado de quem lidera. */
export function TugOfWarBar({ left, right }: Props) {
  const leftPercent = tugLeftPercent(left.points, right.points)
  const leader = left.points === right.points ? null : left.points > right.points ? 'left' : 'right'
  const label =
    leader === null
      ? `Cabo de guerra empatado: ${formatNumber(left.points)} a ${formatNumber(right.points)}`
      : `Cabo de guerra: ${leader === 'left' ? left.name : right.name} está puxando a corda`

  return (
    <div role="img" aria-label={label} className="mt-4 flex items-center border-t-2 border-stroke/60 pt-3">
      <TugCapybara side="left" color={left.color} pulling={leader === 'left'} />

      {/* -mx-2 + z-10: a ponta da corda de cada capivara entra por baixo da barra.
          Trilha, cores, relevo e brilho são os mesmos da Meta Cooperativa. */}
      <div className="relative z-10 -mx-2 flex-1">
        <div className={cn('relative', PROGRESS_TRACK)}>
          <span
            className={cn(
              'absolute inset-y-0 left-0 transition-[width]',
              MOVE,
              PARTNER_FILL[left.color],
              PROGRESS_FILL_DEPTH,
            )}
            style={{ width: `${leftPercent}%` }}
          />
          <span
            className={cn(
              'absolute inset-y-0 right-0 transition-[width]',
              MOVE,
              PARTNER_FILL[right.color],
              PROGRESS_FILL_DEPTH,
            )}
            style={{ width: `${100 - leftPercent}%` }}
          />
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

      <TugCapybara side="right" color={right.color} pulling={leader === 'right'} />
    </div>
  )
}

function TugCapybara({ side, color, pulling }: { side: 'left' | 'right'; color: PartnerColor; pulling: boolean }) {
  const { src, naturalSide } = CAPYBARA[color]
  return (
    // O balanço (.tug-pull) fica no wrapper porque o espelhamento já usa o transform da imagem.
    <span
      className={cn('shrink-0', pulling && 'tug-pull')}
      style={{ '--tug-dir': side === 'left' ? -1 : 1 } as CSSProperties}
    >
      <img
        src={src}
        alt=""
        width={48}
        height={48}
        decoding="async"
        draggable={false}
        className={cn('size-12 object-contain select-none sm:size-14', naturalSide !== side && '-scale-x-100')}
      />
    </span>
  )
}
