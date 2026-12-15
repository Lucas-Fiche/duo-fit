import {
  BicepsFlexed,
  CalendarHeart,
  Crown,
  Flame,
  Footprints,
  HeartHandshake,
  Megaphone,
  Shapes,
  Sunrise,
  Target,
  TreePalm,
  Trophy,
  type LucideIcon,
} from 'lucide-react'

/**
 * Catálogo do Livro de Conquistas. As regras de cada uma são calculadas no
 * banco (função get_achievements); aqui ficam só os textos, o ícone e a cor
 * da medalha. A chave (key) é a mesma que o banco devolve.
 */
export type AchievementKey =
  | 'first_together'
  | 'in_sync'
  | 'effective_nudge'
  | 'goal_reached'
  | 'first_step'
  | 'streak_7'
  | 'streak_30'
  | 'day_off'
  | 'beast_mode'
  | 'versatile'
  | 'early_bird'
  | 'focus'

/** couple = uma conquista só para o casal; individual = cada um tem a sua. */
export type AchievementScope = 'couple' | 'individual'

export type AchievementTone = 'coral' | 'teal' | 'purple' | 'gold'

export type AchievementDefinition = {
  key: AchievementKey
  scope: AchievementScope
  name: string
  /** O que precisa fazer (aparece no detalhe e na comemoração). */
  requirement: string
  /** Frase motivacional do card de detalhe. */
  phrase: string
  icon: LucideIcon
  tone: AchievementTone
  /** Unidade da mini barra de progresso (ex.: "3/7 dias"). */
  unit?: string
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  // Conquistas do casal
  {
    key: 'first_together',
    scope: 'couple',
    name: 'Primeiro Treino Juntos',
    requirement: 'Façam o primeiro check-in marcado como "Treinamos juntos".',
    phrase: 'Suar junto aproxima. Esse foi só o primeiro de muitos!',
    icon: HeartHandshake,
    tone: 'purple',
  },
  {
    key: 'in_sync',
    scope: 'couple',
    name: 'Sintonia Fina',
    requirement: 'Os dois treinam no mesmo dia, 7 vezes no desafio.',
    phrase: 'Quando um vai, o outro vai junto. Isso é parceria de verdade.',
    icon: CalendarHeart,
    tone: 'teal',
    unit: 'dias',
  },
  {
    key: 'effective_nudge',
    scope: 'couple',
    name: 'Cutucada Eficaz',
    requirement: 'Mande uma cutucada e o parceiro treina no mesmo dia, depois dela.',
    phrase: 'Às vezes, tudo o que a gente precisa é de um empurrãozinho.',
    icon: Megaphone,
    tone: 'coral',
  },
  {
    key: 'goal_reached',
    scope: 'couple',
    name: 'Meta Batida',
    requirement: 'Atinjam 100% da Meta Cooperativa do desafio.',
    phrase: 'Objetivo cumprido lado a lado. Hora de aproveitar o prêmio!',
    icon: Trophy,
    tone: 'gold',
    unit: 'pts',
  },

  // Individuais
  {
    key: 'first_step',
    scope: 'individual',
    name: 'Primeiro Passo',
    requirement: 'Publique o seu primeiro check-in de atividade.',
    phrase: 'Toda jornada começa com um passo. O seu já foi dado!',
    icon: Footprints,
    tone: 'teal',
  },
  {
    key: 'streak_7',
    scope: 'individual',
    name: 'Fogo no Parquinho',
    requirement: 'Chegue a uma sequência de 7 dias seguidos (treino ou Day Off).',
    phrase: 'Uma semana inteira sem falhar. O foguinho está aceso!',
    icon: Flame,
    tone: 'coral',
    unit: 'dias',
  },
  {
    key: 'streak_30',
    scope: 'individual',
    name: 'Imparável',
    requirement: 'Chegue a uma sequência de 30 dias seguidos (treino ou Day Off).',
    phrase: 'Um mês sem parar. Isso já virou estilo de vida!',
    icon: Crown,
    tone: 'gold',
    unit: 'dias',
  },
  {
    key: 'day_off',
    scope: 'individual',
    name: 'Descanso Merecido',
    requirement: 'Use uma carta de imunidade (Day Off).',
    phrase: 'Descansar também faz parte do treino. Recarregue e volte com tudo!',
    icon: TreePalm,
    tone: 'teal',
  },
  {
    key: 'beast_mode',
    scope: 'individual',
    name: 'Modo Fera',
    requirement: 'Registre 5 treinos com esforço máximo (5 de 5).',
    phrase: 'Você deixou tudo no treino. Respeita a fera!',
    icon: BicepsFlexed,
    tone: 'coral',
    unit: 'treinos',
  },
  {
    key: 'versatile',
    scope: 'individual',
    name: 'Polivalente',
    requirement: 'Treine 3 modalidades diferentes no desafio.',
    phrase: 'Variar o treino deixa o corpo esperto. Mandou bem!',
    icon: Shapes,
    tone: 'purple',
    unit: 'modalidades',
  },
  {
    key: 'early_bird',
    scope: 'individual',
    name: 'Madrugador',
    requirement: 'Registre um treino entre 4h e 7h da manhã.',
    phrase: 'Enquanto o mundo dormia, você já estava treinando!',
    icon: Sunrise,
    tone: 'gold',
  },
  {
    key: 'focus',
    scope: 'individual',
    name: 'Foco Total',
    requirement: 'Faça 10 check-ins de hábitos (atividades que não contam como treino).',
    phrase: 'Os pequenos hábitos de todo dia são os que mudam tudo.',
    icon: Target,
    tone: 'purple',
    unit: 'hábitos',
  },
]
