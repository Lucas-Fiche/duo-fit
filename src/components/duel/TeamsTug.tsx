import tugRopeUrl from '@/assets/mascots/tug-rope.webp'
import { TeamArt } from './TeamArt'

/**
 * As duas duplas de mascotes disputando a mesma corda, com um trecho de corda
 * entre elas. As três imagens têm a mesma altura e a corda na mesma linha, então
 * basta manter a proporção das larguras (400 : 200 : 400). Decorativa.
 */
export function TeamsTug() {
  return (
    <span className="grid w-full grid-cols-[2fr_1fr_2fr]">
      <TeamArt mascot="capivara" side="left" />
      <img
        src={tugRopeUrl}
        alt=""
        width={200}
        height={331}
        decoding="async"
        draggable={false}
        className="h-auto w-full select-none"
      />
      <TeamArt mascot="lobo-guara" side="right" />
    </span>
  )
}
