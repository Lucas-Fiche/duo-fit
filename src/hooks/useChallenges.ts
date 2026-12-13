import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { useRequiredUser } from '@/contexts/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import { supabase } from '@/lib/supabase'
import {
  cancelActiveChallenge,
  cancelChallenge,
  createChallenge,
  getCurrentChallenge,
  getInvitePreview,
  joinChallenge,
  normalizeInviteCode,
} from '@/services/challenges.service'

/** Desafio em andamento do usuário (ou null). */
export function useCurrentChallenge(options?: { refetchInterval?: number }) {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.currentChallenge(user.id),
    queryFn: getCurrentChallenge,
    refetchInterval: options?.refetchInterval,
  })
}

/** Após criar/entrar/cancelar, recarrega o desafio atual (os guards redirecionam sozinhos). */
function useInvalidateCurrentChallenge() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.currentChallenge(user.id) }),
    [queryClient, user.id],
  )
}

export function useCreateChallenge() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: createChallenge, onSuccess: invalidate })
}

export function useJoinChallenge() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: joinChallenge, onSuccess: invalidate })
}

export function useCancelChallenge() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: cancelChallenge, onSuccess: invalidate })
}

/** Cancela o desafio ativo; os guards levam os dois para o Lobby. */
export function useCancelActiveChallenge() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: cancelActiveChallenge, onSuccess: invalidate })
}

export function useInvitePreview(code: string) {
  const normalized = normalizeInviteCode(code)
  return useQuery({
    queryKey: queryKeys.invitePreview(normalized),
    queryFn: () => getInvitePreview(normalized),
    enabled: normalized.length > 0,
  })
}

/**
 * Sala de espera ao vivo: quando o parceiro entra, o status do desafio muda
 * para 'active' e o Supabase Realtime avisa este navegador na hora.
 */
export function useWaitForPartner(challengeId: string) {
  const invalidate = useInvalidateCurrentChallenge()

  useEffect(() => {
    const channel = supabase
      .channel(`waiting-room:${challengeId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'challenges', filter: `id=eq.${challengeId}` },
        () => void invalidate(),
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [challengeId, invalidate])
}
