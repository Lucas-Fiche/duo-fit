import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import type { TeamMascot } from '@/types/domain'
import { TeamSprite } from './TeamSprite'
import { TugRope } from './TugRope'

type Props = {
  left: TeamMascot
  /** null = o casal adversário ainda não entrou: um quadro "?" segura a outra ponta. */
  right: TeamMascot | null
  /** Quem está na frente: o conjunto dá puxões curtos para esse lado. */
  leading?: 'left' | 'right' | null
  /** Mais corda entre as duplas (Etapa 1 da criação). */
  longRope?: boolean
}

/**
 * Cabo de guerra entre dois casais: Home, Sala de espera e criação do desafio.
 * As duplas se encostam no meio e uma corda única passa por trás das duas, da mão
 * de uma até a mão da outra. Tudo se move junto, então a corda nunca se solta.
 * Decorativo: os nomes dos casais vêm em texto por perto.
 */
export function TugOfWarTeams({ left, right, leading = null, longRope = false }: Props) {
  return (
    <span
      className={cn('relative grid w-full', longRope ? 'grid-cols-[2fr_1fr_2fr]' : 'grid-cols-2', leading && 'tug-pull')}
      style={{ '--tug-dir': leading === 'left' ? -1 : 1, '--tug-tilt': '0deg' } as CSSProperties}
    >
      <TugRope className={longRope ? 'inset-x-[35.2%]' : 'inset-x-[44%]'} />
      <TeamSprite mascot={left} side="left" />
      {longRope && <span />}
      {right ? <TeamSprite mascot={right} side="right" /> : <EmptySide />}
    </span>
  )
}

/** Lugar do casal que falta. O fundo opaco esconde o fim da corda. */
function EmptySide() {
  return (
    <span className="relative ml-[8%] flex aspect-[368/331] items-center justify-center rounded-2xl border-2 border-dashed border-stroke bg-surface-container-lowest font-display text-display-lg text-outline-variant">
      ?
    </span>
  )
}
