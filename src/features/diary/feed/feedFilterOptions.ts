import type { FeedFilter } from '@/types/domain'

type FilterOption = { value: FeedFilter; label: string }

const COUPLE_FILTERS: FilterOption[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'treinos', label: 'Treinos' },
  { value: 'meus', label: 'Meus' },
  { value: 'parceiro', label: 'Parceiro' },
  { value: 'juntos', label: 'Treinos Juntos' },
]

const DUEL_FILTERS: FilterOption[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'treinos', label: 'Treinos' },
  { value: 'casal', label: 'Meu Casal' },
]

export function feedFilters(isDuel: boolean): FilterOption[] {
  return isDuel ? DUEL_FILTERS : COUPLE_FILTERS
}

/** Lê o filtro da URL (?filtro=parceiro), aceitando só os que existem na modalidade. */
export function parseFeedFilter(raw: string | null, isDuel: boolean): FeedFilter {
  return feedFilters(isDuel).find((filter) => filter.value === raw)?.value ?? 'todos'
}
