import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { prefetchTabPages } from '@/app/lazyPages'
import { useChallenge } from '@/contexts/ChallengeContext'
import { loadEvolutionTab } from '@/features/diary/evolution/loadEvolutionTab'
import { whenIdle } from '@/lib/idle'
import { prefetchEvolutionData } from './useEvolution'
import { myProfileQuery } from './useProfile'

/**
 * Com o app parado (depois que a tela atual terminou de montar), adianta as
 * outras abas: o código de Diário, Regras, Perfil, Novo Check-in e Evolução
 * e os dados do Feed, da Evolução e do Perfil. Ao tocar na aba, está tudo
 * pronto. O que ainda está "fresco" no cache não é buscado de novo.
 */
export function usePrefetchTabData() {
  const { challenge, me, partner } = useChallenge()
  const queryClient = useQueryClient()
  const challengeId = challenge.id
  const partnerUserId = partner?.user_id ?? null

  useEffect(
    () =>
      whenIdle(() => {
        prefetchTabPages()
        void loadEvolutionTab().catch(() => {})
        void queryClient.prefetchQuery(myProfileQuery(queryClient, me.user_id))
        prefetchEvolutionData(queryClient, challenge, me.user_id)
        // As consultas do Feed vêm no pacote do Diário: não pesam na abertura do app.
        void import('./useFeed')
          .then(({ feedQuery }) => {
            const feed = feedQuery({ challengeId, myUserId: me.user_id, partnerUserId }, 'todos')
            return queryClient.prefetchInfiniteQuery(feed)
          })
          .catch(() => {
            // Sem rede agora: o Diário busca quando for aberto.
          })
      }),
    // Uma vez por desafio: trocar de aba não dispara de novo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [challengeId],
  )
}
