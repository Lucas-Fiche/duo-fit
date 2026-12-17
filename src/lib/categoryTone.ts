import type { Activity } from '@/types/domain'

/**
 * Cor de destaque de cada tipo de atividade, igual em todas as telas
 * (Setup, Regras, Novo Check-in, Diário):
 *   coral → categorias de treino
 *   water → Meta de Água (azul da Hidratação, diferente do turquesa do parceiro)
 *   diet  → Dieta 100% e demais hábitos (verde)
 */
export type CategoryTone = 'coral' | 'water' | 'diet'

type ToneClasses = {
  /** Bolinha do ícone. */
  icon: string
  /** Texto em destaque (pontos, links). */
  text: string
  /** Card selecionado (check-in). */
  selected: string
  /** Ícone do card selecionado. */
  selectedIcon: string
  /** Card ligado no Setup: os hábitos ganham fundo e borda na cor deles. */
  card: string
  /** Linha divisória dentro do card do Setup. */
  line: string
  /** Botões "−" e "+" dos pontos no Setup. */
  button: string
}

export const CATEGORY_TONE: Record<CategoryTone, ToneClasses> = {
  coral: {
    icon: 'bg-primary-soft text-primary',
    text: 'text-primary',
    selected: 'border-coral bg-primary-soft',
    selectedIcon: 'bg-coral text-white',
    card: 'border-stroke bg-surface-container-lowest',
    line: 'border-stroke',
    button: '',
  },
  water: {
    icon: 'bg-water-container text-water',
    text: 'text-water',
    selected: 'border-water-shade bg-water-container',
    selectedIcon: 'bg-water-shade text-white',
    card: 'border-water-line bg-water-soft',
    line: 'border-water-line',
    button: 'border-water-line text-water',
  },
  diet: {
    icon: 'bg-diet-container text-diet',
    text: 'text-diet',
    selected: 'border-diet-shade bg-diet-soft',
    selectedIcon: 'bg-diet-shade text-white',
    card: 'border-diet-line bg-diet-soft',
    line: 'border-diet-line',
    button: 'border-diet-line text-diet',
  },
}

export function activityTone(activity: Pick<Activity, 'is_water' | 'counts_as_workout'>): CategoryTone {
  if (activity.is_water) return 'water'
  return activity.counts_as_workout ? 'coral' : 'diet'
}
