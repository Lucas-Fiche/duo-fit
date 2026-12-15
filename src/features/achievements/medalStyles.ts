import type { AchievementTone } from '@/constants/achievements'

/**
 * Cores de apoio de cada medalha: fundo suave (frase e comemoração), cor da
 * barra de progresso e do texto da data.
 */
export const MEDAL_TONES: Record<AchievementTone, { soft: string; bar: string; text: string }> = {
  coral: {
    soft: 'bg-primary-soft border-coral-line',
    bar: 'bg-coral',
    text: 'text-primary',
  },
  teal: {
    soft: 'bg-secondary-soft border-teal-line',
    bar: 'bg-teal-accent',
    text: 'text-secondary',
  },
  purple: {
    soft: 'bg-tertiary-soft border-tertiary-line',
    bar: 'bg-tertiary',
    text: 'text-tertiary',
  },
  gold: {
    soft: 'bg-gold-soft border-gold-line',
    bar: 'bg-gold',
    text: 'text-gold-shade',
  },
}
