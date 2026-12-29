import { supabase } from '@/lib/supabase'
import type { FeedFilter, FeedItem } from '@/types/domain'
import { getSignedPhotoUrls } from './storage.service'

export const FEED_PAGE_SIZE = 10

type FeedPageParams = {
  challengeId: string
  filter: FeedFilter
  myUserId: string
  partnerUserId: string | null
  /** Quantos itens pular (paginação por offset). */
  offset: number
}

function buildFeedQuery({ challengeId, filter, myUserId, partnerUserId, offset }: FeedPageParams) {
  let query = supabase
    .from('check_ins')
    .select(
      '*, activity:activities(name, icon, category_key, is_water), reactions(*), details:check_in_details(water_ml, day_off_reason, twin_challenge_id)',
    )
    .eq('challenge_id', challengeId)
    // Treino junto: a cópia do parceiro não aparece (um card só para os dois).
    .is('source_check_in_id', null)
    .order('created_at', { ascending: false })
    .range(offset, offset + FEED_PAGE_SIZE - 1)

  // Treino junto é dos dois: aparece em "Meus" e em "Parceiro".
  if (filter === 'meus') query = query.or(`user_id.eq.${myUserId},trained_together.is.true`)
  if (filter === 'parceiro' && partnerUserId) query = query.or(`user_id.eq.${partnerUserId},trained_together.is.true`)
  if (filter === 'casal') query = query.in('user_id', partnerUserId ? [myUserId, partnerUserId] : [myUserId])
  // Só treinos: sem água, dieta nem Day Off (que não tem atividade).
  if (filter === 'treinos') query = query.eq('activity.counts_as_workout', true).not('activity', 'is', null)
  if (filter === 'juntos') query = query.eq('trained_together', true)
  return query
}

/** Uma página do Feed do Diário, do mais recente para o mais antigo. */
export async function getFeedPage(params: FeedPageParams): Promise<FeedItem[]> {
  const { data: rows, error } = await buildFeedQuery(params)
  if (error) throw error

  // Gera os links temporários das fotos desta página de uma vez.
  const paths = rows.flatMap((item) => (item.photo_path ? [item.photo_path] : []))
  const urls = paths.length > 0 ? await getSignedPhotoUrls(paths) : new Map<string, string>()

  return rows.map((item) => ({
    ...item,
    photoUrl: item.photo_path ? (urls.get(item.photo_path) ?? null) : null,
  }))
}
