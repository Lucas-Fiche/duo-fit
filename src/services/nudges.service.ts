import { supabase } from '@/lib/supabase'
import type { Nudge } from '@/types/domain'

/** Cutucadas do dia que envolvem o usuário (enviadas ou recebidas — a RLS filtra). */
export async function getNudgesOfDay(challengeId: string, date: string): Promise<Nudge[]> {
  const { data, error } = await supabase
    .from('nudges')
    .select('*')
    .eq('challenge_id', challengeId)
    .eq('local_date', date)
  if (error) throw error
  return data
}

/** Cutuca o parceiro (o banco limita a 1 por dia e respeita "Permitir cutucadas"). */
export async function sendNudge(input: { challengeId: string; fromUser: string; toUser: string }): Promise<void> {
  const { error } = await supabase.from('nudges').insert({
    challenge_id: input.challengeId,
    from_user: input.fromUser,
    to_user: input.toUser,
  })
  if (error) throw error
}

export async function markNudgeSeen(nudgeId: string): Promise<void> {
  const { error } = await supabase.from('nudges').update({ seen_at: new Date().toISOString() }).eq('id', nudgeId)
  if (error) throw error
}
