import { useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { loadEvolutionTab, prefetchTabPages } from '@/app/lazyPages'
import { useChallenge } from '@/contexts/ChallengeContext'
import { whenIdle } from '@/lib/idle'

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
        // Os módulos das consultas também vêm sob demanda: não pesam na abertura do app.
        void Promise.all([import('./useDiary'), import('./useProfile')])
          .then(([diary, profile]) => {
            const feed = diary.feedQuery({ challengeId, myUserId: me.user_id, partnerUserId }, 'todos')
            void queryClient.prefetchInfiniteQuery(feed)
            void queryClient.prefetchQuery(profile.myProfileQuery(queryClient, me.user_id))
            diary.prefetchEvolutionData(queryClient, challenge, me.user_id)
          })
          .catch(() => {
            // Sem rede agora: cada aba busca o que precisa quando for aberta.
          })
      }),
    // Uma vez por desafio: trocar de aba não dispara de novo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [challengeId],
  )
}
