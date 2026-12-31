import { ACHIEVEMENTS } from '@/constants/achievements'
import { preloadImages } from '@/lib/preloadImages'

/** Deixa as medalhas prontas antes de o Livro abrir (zero "piscada"). */
export function preloadMedals() {
  preloadImages(ACHIEVEMENTS.map((achievement) => achievement.image))
}
