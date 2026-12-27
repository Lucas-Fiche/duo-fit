import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { supabase } from '@/lib/supabase'
import { getCheckInsOfDay } from '@/services/checkins.service'
import { getNudgesOfDay } from '@/services/nudges.service'
import { getCoopProgress, getScoreboard, getTeamScoreboard } from '@/services/scoreboard.service'
import { useChallengeToday } from './useChallengeToday'

// Consultas também usadas para olhar o OUTRO desafio em andamento (Novo Check-in).
export const scoreboardQuery = (challengeId: string) =>
  queryOptions({ queryKey: queryKeys.scoreboard(challengeId), queryFn: () => getScoreboard(challengeId) })

export const todayCheckInsQuery = (challengeId: string, today: string) =>
  queryOptions({
    queryKey: queryKeys.todayCheckIns(challengeId, today),
    queryFn: () => getCheckInsOfDay(challengeId, today),
  })

/** Placar individual do desafio atual (de todos os participantes). */
export function useScoreboard() {
  const { challenge } = useChallenge()
  return useQuery(scoreboardQuery(challenge.id))
}

/** Placar de cada casal (só busca no Duelo entre Casais). */
export function useTeamScoreboard() {
  const { challenge, duel } = useChallenge()
  return useQuery({
    queryKey: queryKeys.teamScoreboard(challenge.id),
    queryFn: () => getTeamScoreboard(challenge.id),
    enabled: duel !== null,
  })
}

/** Placar do meu casal e do adversário. */
export function useDuelScore() {
  const { duel } = useChallenge()
  const query = useTeamScoreboard()
  const scoreOf = (teamId: string | undefined) => query.data?.find((score) => score.teamId === teamId)
  return { query, mine: scoreOf(duel?.myTeam.id), rival: scoreOf(duel?.rivalTeam?.id) }
}

/** Meta cooperativa do desafio atual (não existe no Duelo entre Casais). */
export function useCoopProgress() {
  const { challenge } = useChallenge()
  return useQuery({
    queryKey: queryKeys.coopProgress(challenge.id),
    queryFn: () => getCoopProgress(challenge.id),
  })
}

/** Check-ins de hoje de todos os participantes. */
export function useTodayCheckIns() {
  const { challenge } = useChallenge()
  return useQuery(todayCheckInsQuery(challenge.id, useChallengeToday()))
}

/** Cutucadas de hoje (enviadas e recebidas). */
export function useTodayNudges() {
  const { challenge } = useChallenge()
  const today = useChallengeToday()
  return useQuery({
    queryKey: queryKeys.todayNudges(challenge.id, today),
    queryFn: () => getNudgesOfDay(challenge.id, today),
  })
}

/** Tempo fora do app a partir do qual recarregamos tudo ao voltar (o Realtime pode ter caído). */
const RESUME_REFRESH_MS = 30_000

/** Formato do cache de consultas paginadas (Feed). */
function isPaged(data: unknown): data is { pages: unknown[][] } {
  return typeof data === 'object' && data !== null && 'pages' in data && Array.isArray(data.pages)
}

/**
 * Mantém as telas atualizadas ao vivo: quando outra pessoa publica um
 * check-in, um Day Off é estornado (UPDATE), alguém reage, chega uma
 * cutucada ou o desafio é cancelado, o Supabase Realtime avisa e
 * recarregamos os dados.
 *  - Eventos que eu mesmo causei são ignorados: a mutação já atualizou o cache.
 *  - Reações só mudam o Feed: recarrega só ele.
 *  - Ao voltar ao app depois de 30s fora, recarrega tudo: no celular a
 *    conexão do Realtime costuma cair em segundo plano.
 * Montado no ChallengeGate, uma vez por desafio em andamento: com dois, o que
 * não está na tela também fica em dia (o Novo Check-in consulta os dois).
 */
export function useChallengeRealtime(challengeId: string, userId: string) {
  const queryClient = useQueryClient()

  useEffect(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.challengeData(challengeId) })
    const refreshFeed = () => queryClient.invalidateQueries({ queryKey: queryKeys.feedAll(challengeId) })
    const refreshNudges = () => queryClient.invalidateQueries({ queryKey: queryKeys.nudges(challengeId) })
    // O desafio mudou (ex.: foi cancelado): recarrega e os guards levam ao Lobby.
    const refreshChallenge = () => queryClient.invalidateQueries({ queryKey: queryKeys.ongoingChallenges(userId) })
    // O check-in está em algum dado deste desafio (lista ou páginas do Feed)?
    const isCachedCheckIn = (id: string) =>
      queryClient.getQueriesData({ queryKey: queryKeys.challengeData(challengeId) }).some(([, data]) => {
        const rows = isPaged(data) ? data.pages.flat() : Array.isArray(data) ? data : []
        return rows.some((row) => typeof row === 'object' && row !== null && 'id' in row && row.id === id)
      })
    // No DELETE a linha vem em `old`, só com a chave; sem user_id, conta como de outra pessoa.
    const rowOf = (payload: { new: object; old: object }) =>
      ({ ...payload.old, ...payload.new }) as { id?: string; user_id?: string; check_in_id?: string }

    const channel = supabase
      .channel(`challenge:${challengeId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'check_ins', filter: `challenge_id=eq.${challengeId}` },
        (payload) => {
          if (rowOf(payload).user_id !== userId) void refresh()
        },
      )
      // Check-in removido: o Realtime não entrega DELETE em inscrição com filtro e,
      // no DELETE, só vem o id. Por isso esta escuta não tem filtro: só recarrega se
      // o id estiver nos dados deste desafio (Feed ou check-ins de hoje).
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'check_ins' }, (payload) => {
        const { id } = rowOf(payload)
        if (id && isCachedCheckIn(id)) void refresh()
      })
      // reactions não tem challenge_id, e a RLS deixa chegar as dos meus dois desafios:
      // só recarrega o Feed que mostra o check-in da reação.
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reactions' }, (payload) => {
        const { user_id, check_in_id } = rowOf(payload)
        if (user_id !== userId && check_in_id && isCachedCheckIn(check_in_id)) void refreshFeed()
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'nudges', filter: `to_user=eq.${userId}` }, refreshNudges)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'challenges', filter: `id=eq.${challengeId}` },
        refreshChallenge,
      )
      .subscribe()

    let hiddenAt: number | null = null
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now()
      } else if (hiddenAt !== null && Date.now() - hiddenAt >= RESUME_REFRESH_MS) {
        hiddenAt = null
        void refresh()
        void refreshChallenge()
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange)
      void supabase.removeChannel(channel)
    }
  }, [challengeId, userId, queryClient])
}
