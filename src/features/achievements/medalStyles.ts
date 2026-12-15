import type { AchievementTone } from '@/constants/achievements'

/**
 * Cores de cada tom de medalha: disco sólido com "relevo" (sombra interna
 * mais escura embaixo), aro claro e a cor da mini barra de progresso.
 */
export const MEDAL_TONES: Record<AchievementTone, { disc: string; soft: string; bar: string; text: string }> = {
  coral: {
    disc: 'bg-coral border-coral-line shadow-[inset_0_-4px_0_0_var(--color-coral-shade)]',
    soft: 'bg-primary-soft border-coral-line',
    bar: 'bg-coral',
    text: 'text-primary',
  },
  teal: {
    disc: 'bg-teal-accent border-teal-line shadow-[inset_0_-4px_0_0_var(--color-teal-shade)]',
    soft: 'bg-secondary-soft border-teal-line',
    bar: 'bg-teal-accent',
    text: 'text-secondary',
  },
  purple: {
    disc: 'bg-tertiary border-tertiary-line shadow-[inset_0_-4px_0_0_var(--color-tertiary-shade)]',
    soft: 'bg-tertiary-soft border-tertiary-line',
    bar: 'bg-tertiary',
    text: 'text-tertiary',
  },
  gold: {
    disc: 'bg-gold border-gold-line shadow-[inset_0_-4px_0_0_var(--color-gold-shade)]',
    soft: 'bg-gold-soft border-gold-line',
    bar: 'bg-gold',
    text: 'text-gold-shade',
  },
}
