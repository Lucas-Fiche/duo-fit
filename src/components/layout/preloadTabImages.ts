import tugLeftUrl from '@/assets/brand/tug-left.webp'
import tugRightUrl from '@/assets/brand/tug-right.webp'
import vsGoldUrl from '@/assets/brand/vs-gold.webp'
import tugRopeUrl from '@/assets/mascots/tug-rope.webp'
import { MASCOT_IMAGES } from '@/components/brand/mascotImages'
import { TEAM_MASCOTS } from '@/constants/teams'
import { preloadImages } from '@/lib/preloadImages'
import type { TeamMascot } from '@/types/domain'

/**
 * Imagens fixas da Home e do Diário (~130 KB no total): o VS dourado, os
 * mascotes do Diário vazio, meta batida e Day Off e quem puxa a corda do placar: as
 * capivaras (Duelo no Casal) ou as duplas dos casais (`teams`).
 *
 * Sem isso, cada imagem só começava a baixar quando o card aparecia, depois
 * da resposta do Supabase, e surgia um instante depois do resto do card.
 */
export function preloadTabImages(teams: { mascot: TeamMascot }[]) {
  const tugOfWar =
    teams.length > 0
      ? [tugRopeUrl, ...teams.map((team) => TEAM_MASCOTS[team.mascot].image)]
      : [tugLeftUrl, tugRightUrl]
  preloadImages([
    vsGoldUrl,
    ...tugOfWar,
    MASCOT_IMAGES['goal-reached'].src,
    MASCOT_IMAGES['high-five'].src,
    MASCOT_IMAGES['day-off'].src,
  ])
}
