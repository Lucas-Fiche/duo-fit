import { lazy, Suspense, useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { SegmentedControl } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { usePrefetchEvolution } from '@/hooks/useDiary'
import { getChallengeTiming } from '@/lib/challengeTiming'
import type { FeedFilter } from '@/types/domain'
import { EvolutionTabSkeleton } from './evolution/EvolutionSkeletons'
import { parseFeedFilter } from './feed/feedFilterOptions'
import { FeedFilters } from './feed/FeedFilters'
import { FeedList } from './feed/FeedList'

// A aba Evolução usa a lib de gráficos, que é pesada: ela fica num arquivo
// separado. Começamos a baixá-lo em segundo plano assim que o Diário abre,
// para que ao tocar em "Evolução" ele já esteja pronto.
const loadEvolutionTab = () => import('./evolution/EvolutionTab')
const EvolutionTab = lazy(loadEvolutionTab)

/** Roda a função quando o navegador estiver ocioso (Safari antigo: após 1s). */
function whenIdle(task: () => void) {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(task)
    return () => window.cancelIdleCallback(id)
  }
  const id = setTimeout(task, 1000)
  return () => clearTimeout(id)
}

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
  const { challenge } = useChallenge()
  const prefetchEvolution = usePrefetchEvolution()
  const isOver = getChallengeTiming(challenge).today > challenge.end_date

  useEffect(() => whenIdle(() => void loadEvolutionTab()), [])

  function changeTab(next: Tab) {
    setSearchParams(next === 'feed' ? {} : { aba: next }, { replace: true })
  }

  function changeFilter(next: FeedFilter) {
    setSearchParams(next === 'todos' ? {} : { filtro: next }, { replace: true })
  }

  return (
    <>
      <PageHeader title="Diário do Casal" />
      <main className="flex flex-col gap-5 px-4 pt-1">
        <SegmentedControl
          ariaLabel="Seções do diário"
          value={tab}
          onChange={changeTab}
          options={[
            { value: 'feed', label: 'Feed' },
            { value: 'evolucao', label: 'Evolução', onIntent: prefetchEvolution },
          ]}
        />

        {tab === 'feed' ? (
          <>
            <FeedFilters value={filter} onChange={changeFilter} />
            <FeedList filter={filter} />
          </>
        ) : (
          <Suspense
            fallback={<EvolutionTabSkeleton showWeight={challenge.weekly_weight_enabled} showBanner={!isOver} />}
          >
            <EvolutionTab />
          </Suspense>
        )}
      </main>
    </>
  )
}
