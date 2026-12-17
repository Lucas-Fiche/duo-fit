import type { Activity } from '@/types/domain'

/**
 * Cor de destaque de cada tipo de atividade, igual em todas as telas
 * (Setup, Regras, Novo Check-in, Diário):
 *   coral    → categorias de treino
 *   water    → Meta de Água (azul da Hidratação, diferente do turquesa do parceiro)
 *   tertiary → Dieta 100% e demais hábitos (roxo)
 */
export type CategoryTone = 'coral' | 'water' | 'tertiary'

export const CATEGORY_TONE: Record<
  CategoryTone,
  { icon: string; text: string; selected: string; selectedIcon: string }
> = {
  coral: {
    icon: 'bg-primary-soft text-primary',
    text: 'text-primary',
    selected: 'border-coral bg-primary-soft',
    selectedIcon: 'bg-coral text-white',
  },
  water: {
    icon: 'bg-water-container text-water',
    text: 'text-water',
    selected: 'border-water-shade bg-water-container',
    selectedIcon: 'bg-water-shade text-white',
  },
  tertiary: {
    icon: 'bg-tertiary-container text-tertiary',
    text: 'text-tertiary',
    selected: 'border-tertiary bg-tertiary-soft',
    selectedIcon: 'bg-tertiary text-white',
  },
}

export function activityTone(activity: Pick<Activity, 'is_water' | 'counts_as_workout'>): CategoryTone {
  if (activity.is_water) return 'water'
  return activity.counts_as_workout ? 'coral' : 'tertiary'
}
