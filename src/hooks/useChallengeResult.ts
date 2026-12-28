import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useRequiredUser } from '@/contexts/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import { getChallengeResult, getUnseenResultId, markResultSeen } from '@/services/result.service'

/** Dados da tela de resultado. O resultado não muda mais: pode ficar em cache. */
export function useChallengeResult(challengeId: string) {
  return useQuery({
    queryKey: queryKeys.challengeResult(challengeId),
    queryFn: () => getChallengeResult(challengeId),
    staleTime: Infinity,
  })
}

/** Resultado ainda não visto (a Home e o Lobby abrem a tela de resultado antes de tudo). */
export function useUnseenResult() {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.unseenResult(user.id),
    queryFn: () => getUnseenResultId(user.id),
  })
}

/**
 * O resultado não abriu (ex.: sem internet): segue para o app sem marcar como
 * visto. Esvazia o cache para a Home não trazer de volta; reaparece na próxima abertura.
 */
export function useSkipResult() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return () => {
    queryClient.setQueryData(queryKeys.unseenResult(user.id), null)
    navigate('/')
  }
}

/**
 * Sai da tela de resultado marcando-o como visto. Limpa o cache antes de
 * navegar, senão a Home ou o Lobby redirecionaria de volta. Se a marcação falhar
 * (ex.: sem internet), segue mesmo assim: a tela só volta na próxima abertura.
 */
export function useLeaveResult() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useCallback(
    async (challengeId: string, to: string) => {
      const marked = await markResultSeen(challengeId).then(
        () => true,
        () => false,
      )
      queryClient.setQueryData(queryKeys.unseenResult(user.id), null)
      // Os dois desafios podem acabar juntos: confere se falta ver o outro. Só com a
      // marcação salva, senão o banco devolveria este mesmo resultado de novo.
      if (marked) void queryClient.invalidateQueries({ queryKey: queryKeys.unseenResult(user.id) })
      navigate(to)
    },
    [navigate, queryClient, user.id],
  )
}
