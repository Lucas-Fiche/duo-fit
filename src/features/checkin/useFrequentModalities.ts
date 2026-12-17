import { useQuery } from '@tanstack/react-query'
import { useChallenge } from '@/contexts/ChallengeContext'
import { queryKeys } from '@/lib/queryKeys'
import { getMyRecentModalities, type RecentModality } from '@/services/checkins.service'
import type { Activity } from '@/types/domain'
import { modalityKey, type CheckInChoice } from './selection'

/** Quantos atalhos aparecem em "Mais frequentes". */
const MAX_SHORTCUTS = 4

/**
 * Modalidades que eu mais registrei recentemente no desafio (até 4), da mais
 * feita para a menos feita; empate = a mais recente primeiro. Só entram
 * atividades que ainda existem no desafio.
 */
export function rankFrequent(recent: RecentModality[], activities: Activity[]): CheckInChoice[] {
  const counts = new Map<string, { choice: CheckInChoice; count: number; order: number }>()
  recent.forEach((checkIn, order) => {
    const activity = activities.find((item) => item.id === checkIn.activity_id)
    if (!activity) return
    const name = checkIn.modality_name ?? activity.name
    const key = modalityKey(activity.id, name)
    const current = counts.get(key)
    if (current) current.count += 1
    else {
      // Hábito/atividade antiga: modalidade = a própria atividade (modality null).
      const modality = name === activity.name ? null : name
      counts.set(key, { choice: { activity, modality }, count: 1, order })
    }
  })
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.order - b.order)
    .slice(0, MAX_SHORTCUTS)
    .map((entry) => entry.choice)
}

/** Atalhos de 1 toque do Novo Check-in (vazio para quem ainda não tem histórico). */
export function useFrequentModalities(): CheckInChoice[] {
  const { challenge, me } = useChallenge()
  const query = useQuery({
    queryKey: queryKeys.recentModalities(challenge.id, me.user_id),
    queryFn: () => getMyRecentModalities(challenge.id, me.user_id),
  })
  return rankFrequent(query.data ?? [], challenge.activities)
}
