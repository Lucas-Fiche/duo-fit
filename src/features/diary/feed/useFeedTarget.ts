import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useSearchParams } from 'react-router'
import type { useFeed } from '@/hooks/useFeed'
import type { FeedEntry } from './achievementPosts'

/** Até onde procurar a postagem (é sempre de hoje): se ela foi removida, não baixa o histórico inteiro. */
const MAX_PAGES = 5

/**
 * Postagem pedida no endereço (?post=<id>, do "Ver treino" da Home): rola o Feed
 * até ela. Devolve o id para destacar o card e o ref para ligar no elemento dela.
 */
export function useFeedTarget(feed: ReturnType<typeof useFeed>, entries: FeedEntry[]) {
  const [params] = useSearchParams()
  const location = useLocation()
  const navigationType = useNavigationType()
  // No "voltar" do celular, quem manda é a posição em que a pessoa estava (ScrollRestoration).
  const [isReturning] = useState(navigationType === 'POP' && location.key !== 'default')
  const targetId = isReturning ? null : params.get('post')

  const ref = useRef<HTMLDivElement>(null)
  // Depois que a pessoa mexe na tela, a rolagem é dela.
  const released = useRef(false)
  // Lugar da postagem na lista (-1 = não pedida ou ainda não carregada).
  const position = targetId
    ? entries.findIndex((entry) => entry.type === 'check-in' && entry.item.id === targetId)
    : -1

  useEffect(() => {
    const release = () => {
      released.current = true
    }
    const events = ['touchmove', 'wheel', 'keydown'] as const
    events.forEach((event) => window.addEventListener(event, release, { passive: true }))
    return () => events.forEach((event) => window.removeEventListener(event, release))
  }, [])

  // Também refaz quando a posição muda: o Feed guardado no aparelho aparece primeiro,
  // e uma postagem mais nova que chegue em seguida empurraria esta para baixo.
  useEffect(() => {
    if (position < 0 || released.current) return
    ref.current?.scrollIntoView({ block: 'start' })
    ref.current?.focus({ preventScroll: true })
  }, [position])

  // Não está nas páginas já carregadas: busca as seguintes.
  const { isFetching, isError, hasNextPage, fetchNextPage } = feed
  const pageCount = feed.data?.pages.length ?? 0
  useEffect(() => {
    if (!targetId || position >= 0 || released.current) return
    if (!isFetching && !isError && hasNextPage && pageCount < MAX_PAGES) void fetchNextPage()
  }, [targetId, position, isFetching, isError, hasNextPage, pageCount, fetchNextPage])

  return { targetId, ref }
}
