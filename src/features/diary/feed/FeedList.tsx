import { Mascot } from '@/components/brand/Mascot'
import { Button, Card, ErrorMessage } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useFeed } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import type { FeedFilter } from '@/types/domain'
import { CheckInCard } from './CheckInCard'
import { DayOffCard } from './DayOffCard'
import { WaterCheckInCard } from './WaterCheckInCard'
import { FeedSkeleton } from './FeedSkeleton'

const EMPTY_MESSAGES: Record<FeedFilter, string> = {
  todos: 'Nenhum treino registrado hoje ainda. Quem vai dar o primeiro passo? 💪',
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
      <Card className="flex flex-col items-center gap-4 px-6 pt-6 pb-8 text-center">
        <Mascot pose="training" className="w-40" />
        <p className="font-display text-title-md tracking-tight text-balance text-on-surface">
          {EMPTY_MESSAGES[filter]}
        </p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {items.map((item) => {
        const isMine = item.user_id === me.user_id
        const author = isMine ? me : partner
        if (!author) return null
        if (item.kind === 'day_off') return <DayOffCard key={item.id} item={item} author={author} isMine={isMine} />
        const priority = item.id === firstPhotoId
        // Meta de Água: card compacto com os litros (water_ml só existe na água).
        return item.water_ml != null ? (
          <WaterCheckInCard key={item.id} item={item} author={author} isMine={isMine} priority={priority} />
        ) : (
          <CheckInCard key={item.id} item={item} author={author} isMine={isMine} priority={priority} />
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
