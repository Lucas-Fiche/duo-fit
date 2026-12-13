import { Chip } from '@/components/ui'
import type { FeedFilter } from '@/types/domain'
import { FEED_FILTERS as FILTERS } from './feedFilterOptions'


type FeedFiltersProps = { value: FeedFilter; onChange: (filter: FeedFilter) => void }

/** Chips de filtro no topo do Feed (rolam na horizontal em telas estreitas). */
export function FeedFilters({ value, onChange }: FeedFiltersProps) {
  return (
    <div role="group" aria-label="Filtrar feed" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {FILTERS.map((filter) => (
        <Chip key={filter.value} selected={filter.value === value} onClick={() => onChange(filter.value)}>
          {filter.label}
        </Chip>
      ))}
    </div>
  )
}
