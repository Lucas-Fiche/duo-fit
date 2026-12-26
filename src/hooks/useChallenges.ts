import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect } from 'react'
import { useRequiredUser } from '@/contexts/AuthContext'
import { setLobbyNotice } from '@/lib/lobbyNotice'
import { queryKeys } from '@/lib/queryKeys'
import { supabase } from '@/lib/supabase'
import { isValidInviteCode, normalizeInviteCode } from '@/lib/inviteCode'
import {
  cancelActiveChallenge,
  cancelChallenge,
  createChallenge,
  getCurrentChallenge,
  leaveChallenge,
  withdrawCancelRequest,
} from '@/services/challenges.service'
import { getInvitePreview, getInviteStatus, joinAsRivalTeam, joinChallenge } from '@/services/invites.service'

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

/** Entra como casal adversário num Duelo entre Casais. */
export function useJoinAsRivalTeam() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: joinAsRivalTeam, onSuccess: invalidate })
}

/**
 * Depois de cancelar ou sair: deixa o aviso para o Lobby e zera o desafio atual no
 * cache, e os guards levam ao Lobby. Fica no nível do hook (e não no
 * `mutate`) porque a tela que pediu o cancelamento desmonta nesse momento.
 */
function useBackToLobby(notice: string) {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  return useCallback(() => {
    const key = queryKeys.currentChallenge(user.id)
    setLobbyNotice(notice)
    queryClient.setQueryData(key, null)
    void queryClient.invalidateQueries({ queryKey: key })
  }, [notice, queryClient, user.id])
}

/** Cancela o desafio que ainda está na sala de espera. */
export function useCancelChallenge() {
  const backToLobby = useBackToLobby('Desafio cancelado. O código de convite não funciona mais.')
  return useMutation({ mutationFn: cancelChallenge, onSuccess: backToLobby })
}

/** Sai da sala de espera de um desafio que outra pessoa criou. */
export function useLeaveChallenge() {
  const backToLobby = useBackToLobby('Você saiu do desafio. O convite voltou a ficar livre.')
  return useMutation({ mutationFn: leaveChallenge, onSuccess: backToLobby })
}

/** Cancela o Duelo no Casal em andamento; o parceiro é levado ao Lobby pelo Realtime. */
export function useCancelActiveChallenge() {
  const backToLobby = useBackToLobby('Desafio cancelado. Quando quiserem, é só criar outro.')
  return useMutation({ mutationFn: cancelActiveChallenge, onSuccess: backToLobby })
}

/**
 * "Sim" do meu casal para cancelar o Duelo entre Casais. Se for o segundo
 * "sim", o desafio acaba e o ChallengeGate leva ao Lobby na recarga.
 */
export function useRequestDuelCancel() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: cancelActiveChallenge, onSuccess: invalidate })
}

export function useWithdrawDuelCancel() {
  const invalidate = useInvalidateCurrentChallenge()
  return useMutation({ mutationFn: withdrawCancelRequest, onSuccess: invalidate })
}

export function useInvitePreview(code: string) {
  const normalized = normalizeInviteCode(code)
  return useQuery({
    queryKey: queryKeys.invitePreview(normalized),
    queryFn: () => getInvitePreview(normalized),
    // Código fora do formato nem é consultado: a tela já sabe que é inválido.
    enabled: isValidInviteCode(normalized),
  })
}

/** Situação do convite (aberto, completo...). Não exige login. */
export function useInviteStatus(code: string) {
  const normalized = normalizeInviteCode(code)
  return useQuery({
    queryKey: queryKeys.inviteStatus(normalized),
    queryFn: () => getInviteStatus(normalized),
    enabled: isValidInviteCode(normalized),
  })
}

/**
 * Sala de espera ao vivo: toda entrada ou saída atualiza a linha do desafio
 * (que vira 'active' quando todos entram) e o Realtime avisa na hora.
 */
export function useWaitingRoomRealtime(challengeId: string) {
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
