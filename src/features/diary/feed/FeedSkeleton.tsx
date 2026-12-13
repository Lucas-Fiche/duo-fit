import { Card, Skeleton } from '@/components/ui'

/** Card "fantasma" com o mesmo formato do CheckInCard. */
function CheckInCardSkeleton() {
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Skeleton className="size-12 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <Skeleton className="aspect-[4/3] w-full" />
      <Skeleton className="h-4 w-40" />
      <div className="flex gap-2 border-t border-outline-variant pt-3">
        <Skeleton className="h-8 w-14 rounded-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
        <Skeleton className="h-8 w-14 rounded-full" />
      </div>
    </Card>
  )
}

/** Carregamento do Feed: dois cards fantasmas no lugar da lista. */
export function FeedSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-4">
      <span className="sr-only">Carregando o feed…</span>
      <CheckInCardSkeleton />
      <CheckInCardSkeleton />
    </div>
  )
}
