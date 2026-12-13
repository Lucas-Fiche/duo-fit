import { lazy, Suspense } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { SegmentedControl, Skeleton } from '@/components/ui'
import type { FeedFilter } from '@/types/domain'
import { parseFeedFilter } from './feed/feedFilterOptions'
import { FeedFilters } from './feed/FeedFilters'
import { FeedList } from './feed/FeedList'

// A aba Evolução usa a lib de gráficos; só baixamos quando ela é aberta.
const EvolutionTab = lazy(() => import('./evolution/EvolutionTab'))

type Tab = 'feed' | 'evolucao'

/**
 * Diário do Casal (prints 2 e 2b). Aba e filtro ficam na URL
 * (?aba=evolucao, ?filtro=parceiro), então o botão "voltar" e os links
 * da Home funcionam direitinho.
 */
export function DiaryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: Tab = searchParams.get('aba') === 'evolucao' ? 'evolucao' : 'feed'
  const filter = parseFeedFilter(searchParams.get('filtro'))

  function changeTab(next: Tab) {
    setSearchParams(next === 'feed' ? {} : { aba: next }, { replace: true })
  }

  function changeFilter(next: FeedFilter) {
    setSearchParams(next === 'todos' ? {} : { filtro: next }, { replace: true })
  }

  return (
    <>
      <PageHeader title="Diário do Casal" />
      <main className="flex flex-col gap-4 px-4">
        <SegmentedControl
          ariaLabel="Seções do diário"
          value={tab}
          onChange={changeTab}
          options={[
            { value: 'feed', label: 'Feed' },
            { value: 'evolucao', label: 'Evolução' },
          ]}
        />

        {tab === 'feed' ? (
          <>
            <FeedFilters value={filter} onChange={changeFilter} />
            <FeedList filter={filter} />
          </>
        ) : (
          <Suspense fallback={<Skeleton className="h-60" />}>
            <EvolutionTab />
          </Suspense>
        )}
      </main>
    </>
  )
}
