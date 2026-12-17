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

/** Postgres: "coluna não existe" (migration do treino junto ainda não rodada). */
const UNDEFINED_COLUMN = '42703'

function buildFeedQuery({ challengeId, filter, myUserId, partnerUserId, offset }: FeedPageParams, hideCopies: boolean) {
  let query = supabase
    .from('check_ins')
    .select('*, activity:activities(name, icon, points, category_key), reactions(*)')
    .eq('challenge_id', challengeId)
    .order('created_at', { ascending: false })
    .range(offset, offset + FEED_PAGE_SIZE - 1)

  // Treino junto: a cópia do parceiro não aparece (um card só para os dois).
  if (hideCopies) query = query.is('source_check_in_id', null)

  // Treino junto é dos dois: aparece em "Meus" e em "Parceiro".
  if (filter === 'meus') query = query.or(`user_id.eq.${myUserId},trained_together.is.true`)
  if (filter === 'parceiro' && partnerUserId) query = query.or(`user_id.eq.${partnerUserId},trained_together.is.true`)
  if (filter === 'juntos') query = query.eq('trained_together', true)
  return query
}

/** Uma página do Feed do Diário, do mais recente para o mais antigo. */
export async function getFeedPage(params: FeedPageParams): Promise<FeedItem[]> {
  let { data, error } = await buildFeedQuery(params, true)
  // Banco sem a migration do treino junto: busca sem o filtro das cópias.
  if (error?.code === UNDEFINED_COLUMN) ({ data, error } = await buildFeedQuery(params, false))
  if (error) throw error
  const rows = data ?? []

  // Gera os links temporários das fotos desta página de uma vez.
  const paths = rows.flatMap((item) => (item.photo_path ? [item.photo_path] : []))
  const urls = paths.length > 0 ? await getSignedPhotoUrls(paths) : new Map<string, string>()

  return rows.map((item) => ({
    ...item,
    photoUrl: item.photo_path ? (urls.get(item.photo_path) ?? null) : null,
  }))
}
