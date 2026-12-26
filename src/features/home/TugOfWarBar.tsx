import tugLeftUrl from '@/assets/brand/tug-left.webp'
import tugRightUrl from '@/assets/brand/tug-right.webp'
import { formatNumber } from '@/constants/activities'
import { cn } from '@/lib/cn'
import type { PartnerColor } from '@/types/domain'
import { TugBar, type TugSide } from './TugBar'
import { TugPuller } from './TugPuller'

type Side = TugSide & { name: string }

/**
 * As imagens vêm prontas para um lado: a capivara turquesa puxa para a
 * esquerda e a coral para a direita. Quando a cor cai no outro lado (ex.:
 * a coral à esquerda), a imagem é espelhada e continua puxando para fora.
 */
function capybaraOf(color: PartnerColor) {
  return color === 'teal'
    ? { src: tugLeftUrl, naturalSide: 'left' as const }
    : { src: tugRightUrl, naturalSide: 'right' as const }
}

/** Cabo de guerra na base do placar individual: uma capivara de cada lado da barra. */
export function TugOfWarBar({ left, right }: { left: Side; right: Side }) {
  const leader = left.points === right.points ? null : left.points > right.points ? 'left' : 'right'
  const label =
    leader === null
      ? `Cabo de guerra empatado: ${formatNumber(left.points)} a ${formatNumber(right.points)}`
      : `Cabo de guerra: ${leader === 'left' ? left.name : right.name} está puxando a corda`

  return (
    <div role="img" aria-label={label} className="mt-4 flex items-center border-t-2 border-stroke/60 pt-3">
      <TugCapybara side="left" color={left.color} pulling={leader === 'left'} />
      {/* -mx-2 + z-10: a ponta da corda de cada capivara entra por baixo da barra. */}
      <div className="relative z-10 -mx-2 flex-1">
        <TugBar left={left} right={right} />
      </div>
      <TugCapybara side="right" color={right.color} pulling={leader === 'right'} />
    </div>
  )
}

function TugCapybara({ side, color, pulling }: { side: 'left' | 'right'; color: PartnerColor; pulling: boolean }) {
  const { src, naturalSide } = capybaraOf(color)
  return (
    <TugPuller side={side} pulling={pulling} className="shrink-0">
      <img
        src={src}
        alt=""
        width={48}
        height={48}
        decoding="async"
        draggable={false}
        className={cn('size-12 object-contain select-none sm:size-14', naturalSide !== side && '-scale-x-100')}
      />
    </TugPuller>
  )
}
