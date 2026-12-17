import { normalizeText } from '@/lib/text'
import type { ActivityDraft, ProofType } from '@/types/domain'

/**
 * Catálogo de atividades do DuoFit, organizado por CATEGORIAS.
 *
 * - Categorias de treino: o casal liga/desliga cada uma no Setup e escolhe
 *   quantos pontos ela vale. Todas as modalidades de uma categoria ligada
 *   ficam disponíveis no check-in. No X1, cada categoria pontua 1x por dia
 *   por pessoa; check-ins extras na mesma categoria somam só para a Meta do
 *   Casal.
 * - Hábitos diários (Meta de Água e Dieta 100%): fora das categorias, 1x por
 *   dia, cada um com sua cor.
 *
 * Nome, ícone e comprovação de cada categoria também estão no banco
 * (função create_challenge): mudou aqui, mude lá.
 */

export type WorkoutCategoryKey = 'forca' | 'cardio' | 'esportes' | 'corpo-mente'
export type HabitKey = 'agua' | 'dieta'
export type CategoryKey = WorkoutCategoryKey | HabitKey

export type Modality = {
  /** Identificador estável (não vai para o banco: lá fica o nome). */
  id: string
  name: string
  /** Chave do ícone em ACTIVITY_ICON_LIST. */
  icon: string
}

export type WorkoutCategory = {
  key: WorkoutCategoryKey
  name: string
  icon: string
  modalities: Modality[]
}

export type DailyHabit = {
  key: HabitKey
  name: string
  icon: string
  /** Linha curta embaixo do nome ("Garrafinhas, sem foto"). */
  subtitle: string
  defaultPoints: number
  proof: ProofType
}

/** Pontos sugeridos para cada categoria de treino. */
export const DEFAULT_WORKOUT_POINTS = 2

export const WORKOUT_CATEGORIES: WorkoutCategory[] = [
  {
    key: 'forca',
    name: 'Força & Academia',
    icon: 'dumbbell',
    modalities: [
      { id: 'musculacao', name: 'Musculação', icon: 'dumbbell' },
      { id: 'crossfit', name: 'Crossfit', icon: 'weight' },
      { id: 'funcional', name: 'Funcional', icon: 'zap' },
      { id: 'calistenia', name: 'Calistenia', icon: 'biceps-flexed' },
      { id: 'treino-em-casa', name: 'Treino em Casa', icon: 'house' },
    ],
  },
  {
    key: 'cardio',
    name: 'Cardio & Rua',
    icon: 'person-running',
    modalities: [
      { id: 'corrida', name: 'Corrida', icon: 'person-running' },
      { id: 'caminhada', name: 'Caminhada', icon: 'person-walking' },
      { id: 'ciclismo', name: 'Ciclismo / Bike', icon: 'bike' },
      { id: 'spinning', name: 'Spinning', icon: 'person-cycling' },
      { id: 'natacao', name: 'Natação', icon: 'person-swimming' },
      { id: 'pular-corda', name: 'Pular Corda', icon: 'activity' },
      { id: 'trilha', name: 'Trilha / Hiking', icon: 'mountain' },
    ],
  },
  {
    key: 'esportes',
    name: 'Esportes',
    icon: 'volleyball',
    modalities: [
      { id: 'beach-tennis', name: 'Beach Tennis', icon: 'tree-palm' },
      { id: 'futebol', name: 'Futebol', icon: 'goal' },
      { id: 'volei', name: 'Vôlei', icon: 'volleyball' },
      { id: 'tenis', name: 'Tênis', icon: 'tennis-ball' },
      { id: 'basquete', name: 'Basquete', icon: 'basketball' },
      { id: 'luta', name: 'Luta / Artes Marciais', icon: 'hand-fist' },
      { id: 'danca', name: 'Dança', icon: 'music' },
      { id: 'escalada', name: 'Escalada', icon: 'mountain-snow' },
    ],
  },
  {
    key: 'corpo-mente',
    name: 'Corpo & Mente',
    icon: 'flower-2',
    modalities: [
      { id: 'pilates', name: 'Pilates', icon: 'person-standing' },
      { id: 'yoga', name: 'Yoga', icon: 'flower-2' },
      { id: 'mobilidade', name: 'Mobilidade / Alongamento', icon: 'person-arms-spread' },
      { id: 'meditacao', name: 'Meditação', icon: 'brain' },
    ],
  },
]

export const DAILY_HABITS: DailyHabit[] = [
  {
    key: 'agua',
    name: 'Meta de Água',
    icon: 'droplet',
    subtitle: 'Garrafinhas, sem foto',
    defaultPoints: 0.5,
    proof: 'none',
  },
  {
    key: 'dieta',
    name: 'Dieta 100%',
    icon: 'utensils',
    subtitle: 'Foto/Print',
    defaultPoints: 1,
    proof: 'photo_or_print',
  },
]

/** "Musculação, Crossfit, Funcional..." (subtítulo do card da categoria). */
export function categoryExamples(category: WorkoutCategory, count = 3): string {
  const names = category.modalities.slice(0, count).map((modality) => modality.name)
  return category.modalities.length > count ? `${names.join(', ')}...` : names.join(', ')
}

export function findWorkoutCategory(key: string | null | undefined): WorkoutCategory | undefined {
  return WORKOUT_CATEGORIES.find((category) => category.key === key)
}

export function findDailyHabit(key: string | null | undefined): DailyHabit | undefined {
  return DAILY_HABITS.find((habit) => habit.key === key)
}

/**
 * Ícone de uma modalidade registrada: o do catálogo quando o nome bate
 * (sem acentos), senão o da própria categoria ("Outra atividade").
 */
export function modalityIcon(categoryKey: string | null | undefined, name: string, fallback: string): string {
  const term = normalizeText(name)
  const modality = findWorkoutCategory(categoryKey)?.modalities.find((item) => normalizeText(item.name) === term)
  return modality?.icon ?? fallback
}

/** Ícone de uma modalidade pelo nome, em qualquer categoria (ex.: "Atividade Favorita"). */
export function findModalityIcon(name: string): string | undefined {
  const term = normalizeText(name)
  for (const category of WORKOUT_CATEGORIES) {
    const modality = category.modalities.find((item) => normalizeText(item.name) === term)
    if (modality) return modality.icon
  }
  return undefined
}

/** Modalidades cujo nome contém a busca (sem acentos nem maiúsculas). */
export function searchModalities(query: string, modalities: Modality[]): Modality[] {
  const term = normalizeText(query)
  if (!term) return modalities
  return modalities.filter((modality) => normalizeText(modality.name).includes(term))
}

/** Escolhas do Setup: cada categoria/hábito ligado ou não, e quanto vale. */
export type CategorySetting = { enabled: boolean; points: number }
export type CategorySettings = Record<CategoryKey, CategorySetting>

/** Começa com tudo ligado: o casal desliga o que não quiser. */
export function defaultCategorySettings(): CategorySettings {
  const workouts = WORKOUT_CATEGORIES.map((category) => [
    category.key,
    { enabled: true, points: DEFAULT_WORKOUT_POINTS },
  ])
  const habits = DAILY_HABITS.map((habit) => [habit.key, { enabled: true, points: habit.defaultPoints }])
  return Object.fromEntries([...workouts, ...habits]) as CategorySettings
}

/**
 * Atividades que vão para o banco: só as ligadas, treinos primeiro.
 * Nome, ícone e comprovação também seguem (o banco usa os dele pela
 * category_key, mas assim o app funciona mesmo antes da migration).
 */
export function settingsToActivities(settings: CategorySettings): ActivityDraft[] {
  const workouts: ActivityDraft[] = WORKOUT_CATEGORIES.filter((category) => settings[category.key].enabled).map(
    (category) => ({
      categoryKey: category.key,
      name: category.name,
      icon: category.icon,
      points: settings[category.key].points,
      proof: 'live_photo',
      countsAsWorkout: true,
    }),
  )
  const habits: ActivityDraft[] = DAILY_HABITS.filter((habit) => settings[habit.key].enabled).map((habit) => ({
    categoryKey: habit.key,
    name: habit.name,
    icon: habit.icon,
    points: settings[habit.key].points,
    proof: habit.proof,
    countsAsWorkout: false,
  }))
  return [...workouts, ...habits]
}
