import { supabase } from '@/lib/supabase'
import type { Profile } from '@/types/domain'

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return data
}

/** Campos do perfil que o próprio usuário pode alterar (iguais aos GRANTs do banco). */
export type ProfilePatch = Partial<
  Pick<
    Profile,
    | 'display_name'
    | 'avatar_url'
    | 'notify_partner_checkin'
    | 'notify_reactions'
    | 'allow_nudges'
    | 'weekly_weight_reminder'
    | 'water_goal_ml'
  >
>

export async function updateProfile(userId: string, patch: ProfilePatch): Promise<void> {
  const { error } = await supabase.from('profiles').update(patch).eq('id', userId)
  if (error) throw error
}
