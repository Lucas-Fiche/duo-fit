import { PageSection } from '@/components/layout/PageSection'
import { Card, Skeleton } from '@/components/ui'

// Esqueletos da aba Evolução. Cada um tem a mesma altura da seção de verdade
// (título real no fundo, gráfico de h-44 e o "Ver em tabela"), para a tela não pular
// quando os dados chegam. Ficam fora do EvolutionTab porque o Diário usa o
// esqueleto completo enquanto baixa a biblioteca de gráficos.

/** Altura das barras fantasmas (% do gráfico), em pares: uma por pessoa. */
const GHOST_BARS = [
  [45, 60],
  [70, 55],
  [35, 50],
  [60, 80],
]

export function WeightBannerSkeleton() {
  return <Skeleton className="h-[88px] rounded-2xl" />
}

export function WeightChartSkeleton() {
  return (
    <PageSection title="Evolução do Peso">
      <Card className="flex flex-col gap-3">
        <div className="flex items-start justify-between">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="size-10 rounded-md" />
        </div>
        <Skeleton className="h-44" />
        <Skeleton className="h-4 w-24" />
      </Card>
    </PageSection>
  )
}

export function ConsistencyChartSkeleton() {
  return (
    <PageSection title="Consistência Semanal">
      <Card className="flex flex-col gap-3">
        {/* Barras fantasmas no lugar do gráfico, apoiadas na base. */}
        <div className="flex h-44 items-end justify-around gap-4 px-4">
          {GHOST_BARS.map((pair, week) => (
            <div key={week} className="flex h-full flex-1 items-end justify-center gap-0.5">
              {pair.map((height, person) => (
                <Skeleton key={person} className="w-5 max-w-[24px] rounded-t-[4px]" style={{ height: `${height}%` }} />
              ))}
            </div>
          ))}
        </div>
        <Skeleton className="h-4 w-24" />
      </Card>
    </PageSection>
  )
}

/** As 4 caixinhas das Estatísticas do Casal. */
export function StatsTilesSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-[126px] rounded-2xl" />
      ))}
    </div>
  )
}

export function StatsGridSkeleton() {
  return (
    <PageSection title="Estatísticas do Casal">
      <StatsTilesSkeleton />
    </PageSection>
  )
}

type EvolutionTabSkeletonProps = {
  showWeight: boolean
  showBanner: boolean
}

/** Aba inteira enquanto a biblioteca de gráficos baixa. */
export function EvolutionTabSkeleton({ showWeight, showBanner }: EvolutionTabSkeletonProps) {
  return (
    <div role="status" className="flex flex-col gap-7">
      <span className="sr-only">Carregando a evolução…</span>
      {showWeight && showBanner && <WeightBannerSkeleton />}
      {showWeight && <WeightChartSkeleton />}
      <ConsistencyChartSkeleton />
      <StatsGridSkeleton />
    </div>
  )
}
