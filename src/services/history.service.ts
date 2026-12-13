import { todayIn } from '@/lib/dates'
import { supabase } from '@/lib/supabase'
import type { ChallengeReward, CoopProgress, MemberWithProfile, ScoreboardEntry, Challenge } from '@/types/domain'
import { getCoopProgress, getScoreboard } from './scoreboard.service'

export type PastChallenge = Challenge & {
  members: MemberWithProfile[]
  rewards: ChallengeReward[]
  scores: ScoreboardEntry[]
  coop: CoopProgress
}

/**
 * Desafios que já terminaram (passaram da data final). Os cancelados na
 * sala de espera não entram. O resultado final é recalculado pelo banco a
 * partir dos check-ins, igual ao placar ao vivo.
 */
export async function getPastChallenges(): Promise<PastChallenge[]> {
  const { data, error } = await supabase
    .from('challenges')
    .select('*, members:challenge_members(*, profile:profiles(*)), rewards:challenge_rewards(*)')
    .eq('status', 'active')
    .order('start_date', { ascending: false })
  if (error) throw error

  const finished = data.filter((challenge) => challenge.end_date < todayIn(challenge.timezone))

  return Promise.all(
    finished.map(async (challenge) => {
      const [scores, coop] = await Promise.all([getScoreboard(challenge.id), getCoopProgress(challenge.id)])
      return { ...challenge, scores, coop }
    }),
  )
}
