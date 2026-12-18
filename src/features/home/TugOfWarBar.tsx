import type { CSSProperties } from 'react'
import tugLeftUrl from '@/assets/brand/tug-left.webp'
import tugRightUrl from '@/assets/brand/tug-right.webp'
import { formatNumber } from '@/constants/activities'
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

// Degradê do lado de cada um: mais escuro na ponta, mais claro perto do nó.
const FILL: Record<PartnerColor, { left: string; right: string }> = {
  teal: {
    left: 'bg-linear-to-r from-teal-shade to-teal-accent',
    right: 'bg-linear-to-l from-teal-shade to-teal-accent',
  },
  coral: {
    left: 'bg-linear-to-r from-coral-shade to-coral',
    right: 'bg-linear-to-l from-coral-shade to-coral',
  },
}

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

      {/* -mx-2 + z-10: a ponta da corda de cada capivara entra por baixo da barra. */}
      <div className="relative z-10 -mx-2 flex h-3.5 flex-1 items-center rounded-full bg-surface-container">
        <span
          className={cn(
            'absolute inset-y-0 left-0 rounded-l-full transition-[width] duration-500 ease-out motion-reduce:transition-none',
            FILL[left.color].left,
          )}
          style={{ width: `${leftPercent}%` }}
        />
        <span
          className={cn(
            'absolute inset-y-0 right-0 rounded-r-full transition-[width] duration-500 ease-out motion-reduce:transition-none',
            FILL[right.color].right,
          )}
          style={{ width: `${100 - leftPercent}%` }}
        />
        {/* Nó da corda: marca onde está o "meio" agora. */}
        <span
          className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-gold shadow-sm transition-[left] duration-500 ease-out motion-reduce:transition-none"
          style={{ left: `${leftPercent}%` }}
        />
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
