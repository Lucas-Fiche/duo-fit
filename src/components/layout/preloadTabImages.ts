import vsBadgeUrl from '@/assets/brand/vs-badge.webp'
import { MASCOT_IMAGES } from '@/components/brand/mascotImages'
import { preloadImages } from '@/lib/preloadImages'

/**
 * Imagens fixas da Home e do Diário (~140 KB no total): selo VS do placar e
 * os mascotes de treino, cutucada, meta batida e Day Off.
 *
 * Sem isso, cada imagem só começava a baixar quando o card aparecia, depois
 * da resposta do Supabase, e surgia um instante depois do resto do card.
 */
export function preloadTabImages() {
  preloadImages([
    vsBadgeUrl,
    MASCOT_IMAGES['goal-reached'].src,
    MASCOT_IMAGES.nudge.src,
    MASCOT_IMAGES.training.src,
    MASCOT_IMAGES['day-off'].src,
  ])
}
