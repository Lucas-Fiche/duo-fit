import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useSyncExternalStore } from 'react'
import { useRequiredUser } from '@/contexts/AuthContext'
import { setLobbyNotice } from '@/lib/lobbyNotice'
import { queryKeys } from '@/lib/queryKeys'
import { getSelectedChallengeId, selectChallenge, subscribeSelectedChallenge } from '@/lib/selectedChallenge'
import { showToast } from '@/lib/toast'
import { isValidInviteCode, normalizeInviteCode } from '@/lib/inviteCode'
import {
  cancelActiveChallenge,
  cancelChallenge,
  createChallenge,
  getOngoingChallenges,
  leaveChallenge,
  withdrawCancelRequest,
} from '@/services/challenges.service'
import { getInvitePreview, getInviteStatus, joinAsRivalTeam, joinChallenge } from '@/services/invites.service'
import type { ChallengeDetails } from '@/types/domain'

/** Desafios em andamento do usuário (inclui os da sala de espera): até um de cada modalidade. */
export function useOngoingChallenges(options?: { refetchInterval?: number }) {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.ongoingChallenges(user.id),
    queryFn: getOngoingChallenges,
    refetchInterval: options?.refetchInterval,
  })
}

/**
 * O desafio que o app mostra (ou null). Com dois em andamento, é o escolhido em
 * "Seus desafios"; sem escolha (ou se ele acabou), o que já começou vem antes
 * do que ainda espera gente entrar.
 */
export function useCurrentChallenge() {
  const user = useRequiredUser()
  const { data: ongoing, isLoading, isFetching, error, refetch } = useOngoingChallenges()
  const selectedId = useSyncExternalStore(subscribeSelectedChallenge, () => getSelectedChallengeId(user.id))
  const data = ongoing && pickCurrent(ongoing, selectedId)
  // Falhou só a atualização (sinal fraco)? O que já está guardado continua valendo.
  return { data, ongoing, isLoading, isFetching, refetch, error: ongoing ? null : error }
}

function pickCurrent(ongoing: ChallengeDetails[], selectedId: string | null): ChallengeDetails | null {
  return (
    ongoing.find((challenge) => challenge.id === selectedId) ??
    // O mais antigo: quando o segundo começa, a tela não muda sozinha.
    ongoing.filter((challenge) => challenge.status === 'active').at(-1) ??
    ongoing[0] ??
    null
  )
}

/** Após criar/entrar/cancelar, recarrega os desafios (os guards redirecionam sozinhos). */
function useInvalidateOngoingChallenges() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: queryKeys.ongoingChallenges(user.id) }),
    [queryClient, user.id],
  )
}

/** Criou ou entrou: o app passa a mostrar o desafio novo, mesmo com outro em andamento. */
function useOpenNewChallenge() {
  const user = useRequiredUser()
  const invalidate = useInvalidateOngoingChallenges()
  return useCallback(
    (challengeId: string) => {
      selectChallenge(user.id, challengeId)
      return invalidate()
    },
    [invalidate, user.id],
  )
}

export function useCreateChallenge() {
  const open = useOpenNewChallenge()
  return useMutation({ mutationFn: createChallenge, onSuccess: (challenge) => open(challenge.id) })
}

export function useJoinChallenge() {
  const open = useOpenNewChallenge()
  return useMutation({ mutationFn: joinChallenge, onSuccess: open })
}

/** Entra como casal adversário num Duelo entre Casais. */
export function useJoinAsRivalTeam() {
  const open = useOpenNewChallenge()
  return useMutation({ mutationFn: joinAsRivalTeam, onSuccess: open })
}

/**
 * Depois de cancelar ou sair: tira o desafio do cache, e os guards levam ao
 * outro desafio (com um aviso rápido) ou ao Lobby (com o aviso lá). Fica no
 * nível do hook (e não no `mutate`) porque a tela que pediu desmonta nesse momento.
 */
function useForgetChallenge(notice: string) {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  return useCallback(
    (challengeId: string) => {
      const key = queryKeys.ongoingChallenges(user.id)
      const rest = (queryClient.getQueryData<ChallengeDetails[]>(key) ?? []).filter(({ id }) => id !== challengeId)
      if (rest.length > 0) showToast(notice)
      else setLobbyNotice(notice)
      queryClient.setQueryData(key, rest)
      void queryClient.invalidateQueries({ queryKey: key })
    },
    [notice, queryClient, user.id],
  )
}

/** Cancela o desafio que ainda está na sala de espera. */
export function useCancelChallenge() {
  const forget = useForgetChallenge('Desafio cancelado. O código de convite não funciona mais.')
  return useMutation({ mutationFn: cancelChallenge, onSuccess: (_, challengeId) => forget(challengeId) })
}

/** Sai da sala de espera de um desafio que outra pessoa criou. */
export function useLeaveChallenge() {
  const forget = useForgetChallenge('Você saiu do desafio. O convite voltou a ficar livre.')
  return useMutation({ mutationFn: leaveChallenge, onSuccess: (_, challengeId) => forget(challengeId) })
}

/** Cancela o Duelo no Casal em andamento; o parceiro fica sabendo pelo Realtime. */
export function useCancelActiveChallenge() {
  const forget = useForgetChallenge('Desafio cancelado. Quando quiserem, é só criar outro.')
  return useMutation({ mutationFn: cancelActiveChallenge, onSuccess: (_, { challengeId }) => forget(challengeId) })
}

/**
 * "Sim" do meu casal para cancelar o Duelo entre Casais. Se for o segundo
 * "sim", o desafio acaba e o ChallengeGate leva à tela certa na recarga.
 */
export function useRequestDuelCancel() {
  const invalidate = useInvalidateOngoingChallenges()
  return useMutation({ mutationFn: cancelActiveChallenge, onSuccess: invalidate })
}

export function useWithdrawDuelCancel() {
  const invalidate = useInvalidateOngoingChallenges()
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
