import { WATER_ICON } from '@/constants/water'
import { normalizeText } from '@/lib/text'
import type { ActivityDraft, ProofType } from '@/types/domain'

/**
 * Catálogo de Modalidades do Setup ("+ Explorar catálogo de modalidades").
 * O tipo da categoria define as regras de cada item:
 *   - workout → treino físico: conta como treino (streak, Day Off) e pede
 *     nível de esforço 1–5 no check-in; vale 2 pts e pede foto na hora.
 *   - habit   → hábito: sem esforço; vale 1 pt e aceita foto ou print.
 * Os pontos e a comprovação podem ser editados depois, no próprio Setup.
 */
export type CatalogKind = 'workout' | 'habit'

export type CatalogItem = {
  /** Identificador estável do item (não vai para o banco). */
  id: string
  name: string
  /** Chave do ícone em ACTIVITY_ICON_LIST. */
  icon: string
  /**
   * Nomes equivalentes que já contam como "esta modalidade" no desafio
   * (ex.: a atividade padrão "Dieta 100%" = "Dieta / Alimentação Limpa").
   */
  aliases?: string[]
}

export type CatalogCategory = {
  id: string
  title: string
  kind: CatalogKind
  items: CatalogItem[]
}

/** Valores sugeridos por tipo. */
export const CATALOG_KIND_DEFAULTS: Record<
  CatalogKind,
  { points: number; proof: ProofType; countsAsWorkout: boolean }
> = {
  workout: { points: 2, proof: 'live_photo', countsAsWorkout: true },
  habit: { points: 1, proof: 'photo_or_print', countsAsWorkout: false },
}

export const ACTIVITY_CATALOG: CatalogCategory[] = [
  {
    id: 'forca',
    title: 'Força & Academia',
    kind: 'workout',
    items: [
      { id: 'musculacao', name: 'Musculação', icon: 'dumbbell' },
      { id: 'crossfit', name: 'Crossfit', icon: 'weight' },
      { id: 'calistenia', name: 'Calistenia', icon: 'biceps-flexed' },
      { id: 'funcional', name: 'Funcional', icon: 'zap' },
      { id: 'treino-em-casa', name: 'Treino em Casa', icon: 'house' },
    ],
  },
  {
    id: 'cardio',
    title: 'Cardio & Rua',
    kind: 'workout',
    items: [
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
    id: 'esportes',
    title: 'Esportes',
    kind: 'workout',
    items: [
      { id: 'beach-tennis', name: 'Beach Tennis', icon: 'tree-palm' },
      { id: 'tenis', name: 'Tênis', icon: 'tennis-ball' },
      { id: 'futebol', name: 'Futebol', icon: 'goal' },
      { id: 'volei', name: 'Vôlei', icon: 'volleyball' },
      { id: 'basquete', name: 'Basquete', icon: 'basketball' },
      { id: 'luta', name: 'Luta / Artes Marciais', icon: 'hand-fist' },
      { id: 'danca', name: 'Dança', icon: 'music' },
      { id: 'escalada', name: 'Escalada', icon: 'mountain-snow' },
    ],
  },
  {
    id: 'corpo-mente',
    title: 'Corpo & Mente',
    kind: 'workout',
    items: [
      { id: 'pilates', name: 'Pilates', icon: 'person-standing' },
      { id: 'yoga', name: 'Yoga', icon: 'flower-2' },
      { id: 'mobilidade', name: 'Mobilidade / Alongamento', icon: 'person-arms-spread' },
    ],
  },
  {
    id: 'habitos',
    title: 'Hábitos',
    kind: 'habit',
    items: [
      { id: 'dieta', name: 'Dieta / Alimentação Limpa', icon: 'salad', aliases: ['Dieta 100%'] },
      { id: 'hidratacao', name: 'Hidratação (Água)', icon: 'droplet', aliases: ['Meta de Água'] },
      { id: 'sono', name: 'Sono em Dia (7h+)', icon: 'moon' },
      { id: 'sem-alcool', name: 'Sem Álcool / Sem Açúcar', icon: 'wine-off' },
      { id: 'meditacao', name: 'Meditação', icon: 'brain' },
    ],
  },
]

/** Atividade do rascunho do desafio criada a partir de um item do catálogo. */
export function catalogItemToDraft(item: CatalogItem, kind: CatalogKind): ActivityDraft {
  return { id: crypto.randomUUID(), name: item.name, icon: item.icon, ...CATALOG_KIND_DEFAULTS[kind] }
}

/** Todos os nomes que identificam o item (nome + equivalentes), já normalizados. */
function itemNames(item: CatalogItem): string[] {
  return [item.name, ...(item.aliases ?? [])].map(normalizeText)
}

/**
 * Atividades do desafio que correspondem ao item (pelo nome, ignorando acentos).
 * A Meta de Água vale pelo ícone: qualquer atividade com a gota já é "a água"
 * do desafio, para o catálogo não criar uma segunda (só 1 por desafio).
 */
export function findActivitiesForItem(item: CatalogItem, activities: ActivityDraft[]): ActivityDraft[] {
  const names = itemNames(item)
  const isWater = item.icon === WATER_ICON
  return activities.filter(
    (activity) => names.includes(normalizeText(activity.name)) || (isWater && activity.icon === WATER_ICON),
  )
}

/**
 * Filtra o catálogo pela busca: vale o nome do item, um nome equivalente
 * ou o nome da categoria ("esporte" mostra todos os Esportes).
 * Categorias sem nenhum item encontrado somem da lista.
 */
export function searchCatalog(query: string, catalog: CatalogCategory[] = ACTIVITY_CATALOG): CatalogCategory[] {
  const term = normalizeText(query)
  if (!term) return catalog
  return catalog
    .map((category) =>
      normalizeText(category.title).includes(term)
        ? category
        : { ...category, items: category.items.filter((item) => itemNames(item).some((name) => name.includes(term))) },
    )
    .filter((category) => category.items.length > 0)
}
