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
      await markResultSeen(challengeId).catch(() => undefined)
      queryClient.setQueryData(queryKeys.unseenResult(user.id), null)
      // Os dois desafios podem acabar juntos: confere se falta ver o outro.
      void queryClient.invalidateQueries({ queryKey: queryKeys.unseenResult(user.id) })
      navigate(to)
    },
    [navigate, queryClient, user.id],
  )
}
