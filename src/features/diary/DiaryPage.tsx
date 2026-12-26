import { lazy, startTransition, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { loadEvolutionTab } from '@/app/lazyPages'
import { ChallengeSwitcher } from '@/components/challenge/ChallengeSwitcher'
import { PageHeader } from '@/components/layout/PageHeader'
import { SegmentedControl } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { AchievementsBookSheet } from '@/features/achievements/AchievementsBookSheet'
import { AchievementsFab } from '@/features/achievements/AchievementsFab'
import { usePrefetchEvolution } from '@/hooks/useDiary'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { cn } from '@/lib/cn'
import { whenIdle } from '@/lib/idle'
import type { FeedFilter } from '@/types/domain'
import { EvolutionTabSkeleton } from './evolution/EvolutionSkeletons'
import { parseFeedFilter } from './feed/feedFilterOptions'
import { FeedFilters } from './feed/FeedFilters'
import { FeedList } from './feed/FeedList'

// A aba Evolução usa a lib de gráficos, que é pesada: ela fica num arquivo
// separado, baixado em segundo plano (usePrefetchTabData, na moldura das abas).
const EvolutionTab = lazy(loadEvolutionTab)

type Tab = 'feed' | 'evolucao'

/**
 * Diário do Casal (ou do Duelo). Aba e filtro ficam na URL
 * (?aba=evolucao, ?filtro=parceiro), então o botão "voltar" e os links
 * da Home funcionam direitinho.
 */
export function DiaryPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab: Tab = searchParams.get('aba') === 'evolucao' ? 'evolucao' : 'feed'
  const { challenge, duel } = useChallenge()
  const filter = parseFeedFilter(searchParams.get('filtro'), duel !== null)
  // Livro de Conquistas aberto? Também fica na URL (a comemoração abre com ?livro=1).
  const bookOpen = searchParams.get('livro') === '1'
  const prefetchEvolution = usePrefetchEvolution()
  const isOver = useChallengeTiming().today > challenge.end_date
  // Abas já abertas nesta visita ao Diário (a atual entra na hora).
  // (Ajuste de estado durante a renderização, padrão indicado pela doc do React.)
  const [visited, setVisited] = useState<Record<Tab, boolean>>({ feed: false, evolucao: false, [tab]: true })
  if (!visited[tab]) setVisited({ ...visited, [tab]: true })
  // Com o Feed na tela e o celular ocioso, a Evolução já é montada escondida
  // (os gráficos são a parte mais cara de desenhar). Em transição: o React
  // faz o trabalho em pedacinhos e para se a pessoa rolar ou tocar em algo.
  useEffect(() => whenIdle(() => startTransition(() => setVisited((v) => ({ ...v, evolucao: true })))), [])

  function changeTab(next: Tab) {
    setSearchParams(next === 'feed' ? {} : { aba: next }, { replace: true })
  }

  function changeFilter(next: FeedFilter) {
    setSearchParams(next === 'todos' ? {} : { filtro: next }, { replace: true })
  }

  function setBookOpen(open: boolean) {
    setSearchParams(
      (params) => {
        const next = new URLSearchParams(params)
        if (open) next.set('livro', '1')
        else next.delete('livro')
        return next
      },
      { replace: true },
    )
  }

  return (
    <>
      <PageHeader title={duel ? 'Diário do Duelo' : 'Diário do Casal'} subtitle={<ChallengeSwitcher />} />
      {/* pb-16: o fim da lista rola para cima do botão do Livro de Conquistas. */}
      <main className="flex flex-col gap-5 px-4 pt-1 pb-16">
        <SegmentedControl
          ariaLabel="Seções do diário"
          value={tab}
          onChange={changeTab}
          options={[
            { value: 'feed', label: 'Feed' },
            { value: 'evolucao', label: 'Evolução', onIntent: prefetchEvolution },
          ]}
        />

        {/* As duas abas ficam montadas depois da 1ª visita: voltar a uma
            delas não refaz a lista nem redesenha os gráficos. */}
        <div className="relative">
          {visited.feed && (
            <TabPane active={tab === 'feed'}>
              <FeedFilters value={filter} onChange={changeFilter} />
              <FeedList filter={filter} onOpenBook={() => setBookOpen(true)} />
            </TabPane>
          )}
          {visited.evolucao && (
            <TabPane active={tab === 'evolucao'}>
              <Suspense
                fallback={<EvolutionTabSkeleton showWeight={challenge.weekly_weight_enabled} showBanner={!isOver} />}
              >
                <EvolutionTab />
              </Suspense>
            </TabPane>
          )}
        </div>
      </main>

      <AchievementsFab onOpen={() => setBookOpen(true)} />
      {bookOpen && <AchievementsBookSheet onClose={() => setBookOpen(false)} />}
    </>
  )
}

/**
 * Conteúdo de uma aba. A escondida sai da tela e do leitor de tela (inert),
 * mas mantém a largura: os gráficos não precisam se redesenhar ao voltar.
 */
function TabPane({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <div
      inert={!active}
      aria-hidden={!active}
      className={cn('flex flex-col gap-5', !active && 'invisible absolute inset-x-0 top-0 h-0 overflow-hidden')}
    >
      {children}
    </div>
  )
}
