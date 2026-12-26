import { todayIn } from '@/lib/dates'
import { supabase } from '@/lib/supabase'
import type { Challenge, ChallengePeople, ChallengeReward } from '@/types/domain'
import { PEOPLE_SELECT, toChallengePeople } from './challengePeople'
import { getFinalScores, type FinalScores } from './scoreboard.service'

export type PastChallenge = Challenge & ChallengePeople & FinalScores & { rewards: ChallengeReward[] }

/**
 * Desafios que já terminaram (passaram da data final). Os cancelados na
 * sala de espera não entram. O resultado final é recalculado pelo banco a
 * partir dos check-ins, igual ao placar ao vivo.
 */
export async function getPastChallenges(): Promise<PastChallenge[]> {
  const { data, error } = await supabase
    .from('challenges')
    .select(`*, ${PEOPLE_SELECT}, rewards:challenge_rewards(*)`)
    .eq('status', 'active')
    .order('start_date', { ascending: false })
  if (error) throw error

  const finished = data.filter((challenge) => challenge.end_date < todayIn(challenge.timezone))

  return Promise.all(
    finished.map(async (challenge) => ({
      ...challenge,
      ...toChallengePeople(challenge),
      ...(await getFinalScores(challenge)),
    })),
  )
}
