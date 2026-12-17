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

/** Uma página do Feed do Diário, do mais recente para o mais antigo. */
export async function getFeedPage({
  challengeId,
  filter,
  myUserId,
  partnerUserId,
  offset,
}: FeedPageParams): Promise<FeedItem[]> {
  let query = supabase
    .from('check_ins')
    .select('*, activity:activities(name, icon, points, category_key), reactions(*)')
    .eq('challenge_id', challengeId)
    .order('created_at', { ascending: false })
    .range(offset, offset + FEED_PAGE_SIZE - 1)

  if (filter === 'meus') query = query.eq('user_id', myUserId)
  if (filter === 'parceiro' && partnerUserId) query = query.eq('user_id', partnerUserId)
  if (filter === 'juntos') query = query.eq('trained_together', true)

  const { data, error } = await query
  if (error) throw error

  // Gera os links temporários das fotos desta página de uma vez.
  const paths = data.flatMap((item) => (item.photo_path ? [item.photo_path] : []))
  const urls = paths.length > 0 ? await getSignedPhotoUrls(paths) : new Map<string, string>()

  return data.map((item) => ({
    ...item,
    photoUrl: item.photo_path ? (urls.get(item.photo_path) ?? null) : null,
  }))
}
