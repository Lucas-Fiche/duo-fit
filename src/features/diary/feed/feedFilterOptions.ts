import type { FeedFilter } from '@/types/domain'

export const FEED_FILTERS: { value: FeedFilter; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'meus', label: 'Meus' },
  { value: 'parceiro', label: 'Parceiro' },
  { value: 'juntos', label: 'Treinos Juntos' },
]

/** Lê o filtro da URL (?filtro=parceiro), aceitando só valores conhecidos. */
export function parseFeedFilter(raw: string | null): FeedFilter {
  return FEED_FILTERS.some((filter) => filter.value === raw) ? (raw as FeedFilter) : 'todos'
}
