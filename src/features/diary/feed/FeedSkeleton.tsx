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
        <Skeleton className="h-9 w-10 rounded-lg" />
      </div>
      <Skeleton className="aspect-[4/3] w-full rounded-md" />
      <Skeleton className="h-4 w-40" />
      <div className="flex justify-end gap-2 border-t-2 border-stroke pt-3">
        <Skeleton className="size-11 rounded-md" />
        <Skeleton className="size-11 rounded-md" />
        <Skeleton className="size-11 rounded-md" />
        <Skeleton className="size-11 rounded-md" />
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
