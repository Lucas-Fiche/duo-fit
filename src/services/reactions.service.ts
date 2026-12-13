import type { ReactionEmoji } from '@/constants/reactions'
import { supabase } from '@/lib/supabase'

type ReactionInput = { checkInId: string; userId: string; emoji: ReactionEmoji }

/** Reage a um check-in do parceiro (a RLS impede reagir ao próprio). */
export async function addReaction({ checkInId, userId, emoji }: ReactionInput): Promise<void> {
  const { error } = await supabase.from('reactions').insert({ check_in_id: checkInId, user_id: userId, emoji })
  if (error) throw error
}

/** Desfaz a reação (tocar de novo no mesmo emoji). */
export async function removeReaction({ checkInId, userId, emoji }: ReactionInput): Promise<void> {
  const { error } = await supabase
    .from('reactions')
    .delete()
    .eq('check_in_id', checkInId)
    .eq('user_id', userId)
    .eq('emoji', emoji)
  if (error) throw error
}
