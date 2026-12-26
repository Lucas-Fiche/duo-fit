import { useCallback, useRef, useState } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { Button, Card, ErrorMessage, Toast } from '@/components/ui'
import { useChallenge } from '@/contexts/ChallengeContext'
import { useAchievementBook } from '@/hooks/useAchievements'
import { useChallengeTiming } from '@/hooks/useChallengeToday'
import { useDeleteCheckIn } from '@/hooks/useCheckInMutations'
import { useFeed } from '@/hooks/useDiary'
import { getErrorMessage } from '@/lib/errors'
import { firstName } from '@/lib/names'
import type { FeedFilter, FeedItem } from '@/types/domain'
import { AchievementPostCard } from './AchievementPostCard'
import { buildAchievementPosts, filterAchievementPosts, mergeFeed } from './achievementPosts'
import { CheckInCard } from './CheckInCard'
import { DayOffCard } from './DayOffCard'
import { WaterCheckInCard } from './WaterCheckInCard'
import { FeedSkeleton } from './FeedSkeleton'
import { RemoveCheckInSheet } from './RemoveCheckInSheet'

const EMPTY_MESSAGES: Record<FeedFilter, string> = {
  todos: 'Nenhum treino registrado hoje ainda. Quem vai dar o primeiro passo? 💪',
  meus: 'Você ainda não fez nenhum check-in.',
  parceiro: 'Seu parceiro ainda não fez nenhum check-in.',
  juntos: 'Nenhum treino junto registrado ainda.',
}

type FeedListProps = {
  filter: FeedFilter
  /** Atalho das postagens de conquista para o Livro. */
  onOpenBook: () => void
}

/**
 * Lista paginada do Feed, com "Carregar mais" no fim. Check-ins e
 * conquistas desbloqueadas aparecem juntos, na ordem em que aconteceram.
 */
export function FeedList({ filter, onOpenBook }: FeedListProps) {
  const { challenge, me, partner } = useChallenge()
  const feed = useFeed(filter)
  const timing = useChallengeTiming()
  const remove = useDeleteCheckIn()
  const [toRemove, setToRemove] = useState<FeedItem | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const hideToast = useCallback(() => setToast(null), [])
  // Remover só com o desafio em andamento: encerrado, o resultado fica como está.
  const canRemove = challenge.status === 'active' && timing.hasStarted && timing.today <= challenge.end_date

  // Trava síncrona contra duplo toque: isPending só muda na próxima renderização.
  const removingRef = useRef(false)

  function confirmRemove() {
    if (!toRemove || removingRef.current) return
    removingRef.current = true
    remove.mutate(toRemove, {
      onSuccess: () => {
        setToRemove(null)
        setToast('Check-in removido')
      },
      onSettled: () => {
        removingRef.current = false
      },
    })
  }

  function closeRemove() {
    setToRemove(null)
    remove.reset()
  }

  // Mesma consulta do botão do Livro (já em cache): não busca nada a mais.
  const { data: book } = useAchievementBook()

  if (feed.isLoading) return <FeedSkeleton />

  if (feed.error) return <ErrorMessage message={getErrorMessage(feed.error)} />

  const items = feed.data?.pages.flat() ?? []
  // Só a primeira foto da lista ganha prioridade de download.
  const firstPhotoId = items.find((item) => item.photoUrl)?.id
  const partnerId = partner?.user_id ?? null
  const posts = book
    ? filterAchievementPosts(buildAchievementPosts(book, me.user_id, partnerId), filter, me.user_id, partnerId)
    : []
  const entries = mergeFeed(items, posts, feed.hasNextPage)

  // Confirmação e aviso ficam fora da lista: removendo o último check-in, o Feed vira o estado vazio.
  const overlays = (
    <>
      {toRemove && (
        <RemoveCheckInSheet
          item={toRemove}
          partnerName={partner ? firstName(partner.profile.display_name) : null}
          isPending={remove.isPending}
          error={remove.error}
          onConfirm={confirmRemove}
          onCancel={closeRemove}
        />
      )}
      {toast && <Toast message={toast} onDone={hideToast} />}
    </>
  )

  if (entries.length === 0) {
    return (
      <>
        <Card className="flex flex-col items-center gap-4 px-6 pt-6 pb-8 text-center">
          <Mascot pose="training" className="w-40" />
          <p className="font-display text-title-md tracking-tight text-balance text-on-surface">
            {EMPTY_MESSAGES[filter]}
          </p>
        </Card>
        {overlays}
      </>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {entries.map((entry) => {
        if (entry.type === 'achievement') {
          return <AchievementPostCard key={`conquista:${entry.post.id}`} post={entry.post} onOpenBook={onOpenBook} />
        }
        const { item } = entry
        const isMine = item.user_id === me.user_id
        const author = isMine ? me : partner
        if (!author) return null
        if (item.kind === 'day_off') return <DayOffCard key={item.id} item={item} author={author} isMine={isMine} />
        const priority = item.id === firstPhotoId
        // Nunca no check-in do parceiro. setToRemove é estável: o memo dos cards continua valendo.
        const onRemove = isMine && canRemove ? setToRemove : undefined
        // Meta de Água: card compacto com os litros (water_ml só existe na água).
        return item.water_ml != null ? (
          <WaterCheckInCard key={item.id} item={item} author={author} isMine={isMine} onRemove={onRemove} />
        ) : (
          <CheckInCard
            key={item.id}
            item={item}
            author={author}
            isMine={isMine}
            priority={priority}
            onRemove={onRemove}
          />
        )
      })}

      {feed.hasNextPage && (
        <Button variant="outline" fullWidth isLoading={feed.isFetchingNextPage} onClick={() => feed.fetchNextPage()}>
          Carregar mais
        </Button>
      )}

      {overlays}
    </div>
  )
}
