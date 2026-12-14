import { ImageOff } from 'lucide-react'
import { Button, Card, ErrorMessage } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useFeed } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import type { FeedFilter } from '@/types/domain'
import { CheckInCard } from './CheckInCard'
import { DayOffCard } from './DayOffCard'
import { FeedSkeleton } from './FeedSkeleton'

const EMPTY_MESSAGES: Record<FeedFilter, string> = {
  todos: 'Nenhum check-in ainda. O primeiro treino do casal aparece aqui!',
  meus: 'Você ainda não fez nenhum check-in.',
  parceiro: 'Seu parceiro ainda não fez nenhum check-in.',
  juntos: 'Nenhum treino junto registrado ainda.',
}

/** Lista paginada do Feed, com "Carregar mais" no fim. */
export function FeedList({ filter }: { filter: FeedFilter }) {
  const { me, partner } = useChallenge()
  const feed = useFeed(filter)

  if (feed.isLoading) return <FeedSkeleton />

  if (feed.error) return <ErrorMessage message={getErrorMessage(feed.error)} />

  const items = feed.data?.pages.flat() ?? []
  // Só a primeira foto da lista ganha prioridade de download.
  const firstPhotoId = items.find((item) => item.photoUrl)?.id

  if (items.length === 0) {
    return (
      <Card className="flex flex-col items-center gap-3 px-6 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-surface-container-low">
          <ImageOff className="size-7 text-on-surface-variant" aria-hidden />
        </span>
        <p className="text-body-md text-on-surface-variant">{EMPTY_MESSAGES[filter]}</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const isMine = item.user_id === me.user_id
        const author = isMine ? me : partner
        if (!author) return null
        return item.kind === 'day_off' ? (
          <DayOffCard key={item.id} item={item} author={author} isMine={isMine} />
        ) : (
          <CheckInCard key={item.id} item={item} author={author} isMine={isMine} priority={item.id === firstPhotoId} />
        )
      })}

      {feed.hasNextPage && (
        <Button variant="outline" fullWidth isLoading={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
          Carregar mais
        </Button>
      )}
    </div>
  )
}
