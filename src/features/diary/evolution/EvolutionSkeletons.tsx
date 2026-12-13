import { Card, CardTitle, Skeleton } from '@/components/ui'

// Esqueletos da aba Evolução. Cada um tem a mesma altura do card de verdade
// (título real, gráfico de h-44 e o "Ver em tabela"), para a tela não pular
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
  return <Skeleton className="h-16 rounded-lg" />
}

export function WeightChartSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <CardTitle>Evolução do Peso</CardTitle>
        <Skeleton className="h-[30px] w-32" />
      </div>
      <Skeleton className="h-44" />
      <Skeleton className="h-4 w-24" />
    </Card>
  )
}

export function ConsistencyChartSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Consistência Semanal</CardTitle>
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
  )
}

/** As 4 caixinhas das Estatísticas do Casal. */
export function StatsTilesSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3">
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-28" />
      ))}
    </div>
  )
}

export function StatsGridSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <CardTitle>Estatísticas do Casal</CardTitle>
      <StatsTilesSkeleton />
    </Card>
  )
}

type EvolutionTabSkeletonProps = {
  showWeight: boolean
  showBanner: boolean
}

/** Aba inteira enquanto a biblioteca de gráficos baixa. */
export function EvolutionTabSkeleton({ showWeight, showBanner }: EvolutionTabSkeletonProps) {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Carregando a evolução…</span>
      {showWeight && showBanner && <WeightBannerSkeleton />}
      {showWeight && <WeightChartSkeleton />}
      <ConsistencyChartSkeleton />
      <StatsGridSkeleton />
    </div>
  )
}
