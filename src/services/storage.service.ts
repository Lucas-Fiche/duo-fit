import { AppError } from '@/lib/errors'
import { supabase } from '@/lib/supabase'

const CHECKIN_BUCKET = 'checkin-photos'

/**
 * Envia a foto (já comprimida) para o bucket privado.
 * Caminho: {desafio}/{usuário}/{uuid}.jpg — as policies do Storage só
 * deixam gravar na pasta do próprio usuário.
 */
export async function uploadCheckInPhoto(challengeId: string, userId: string, file: File): Promise<string> {
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${challengeId}/${userId}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(CHECKIN_BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw new AppError('Não foi possível enviar a foto. Verifique sua conexão e tente de novo.')
  return path
}

/** Remove uma foto (usado para limpar se o check-in falhar depois do upload). */
export async function removeCheckInPhoto(path: string): Promise<void> {
  await supabase.storage.from(CHECKIN_BUCKET).remove([path])
}

// ---------------------------------------------------------------------
// URLs assinadas (o bucket é privado: cada foto precisa de um link
// temporário). Guardamos as URLs em memória para que, ao recarregar o
// Feed, as mesmas fotos não sejam baixadas de novo pelo navegador.
// ---------------------------------------------------------------------
const SIGNED_URL_TTL_SECONDS = 60 * 60 // 1 hora
const signedUrlCache = new Map<string, { url: string; expiresAt: number }>()

/** Devolve um mapa caminho → URL, pedindo ao Supabase só as que faltam (numa chamada só). */
export async function getSignedPhotoUrls(paths: string[]): Promise<Map<string, string>> {
  const now = Date.now()
  const result = new Map<string, string>()
  const missing: string[] = []

  for (const path of new Set(paths)) {
    const cached = signedUrlCache.get(path)
    // Renova com 5 min de folga para o link não expirar com a tela aberta.
    if (cached && cached.expiresAt - now > 5 * 60 * 1000) result.set(path, cached.url)
    else missing.push(path)
  }

  if (missing.length > 0) {
    const { data, error } = await supabase.storage.from(CHECKIN_BUCKET).createSignedUrls(missing, SIGNED_URL_TTL_SECONDS)
    if (error) throw error
    for (const item of data) {
      if (!item.path || !item.signedUrl) continue
      signedUrlCache.set(item.path, { url: item.signedUrl, expiresAt: now + SIGNED_URL_TTL_SECONDS * 1000 })
      result.set(item.path, item.signedUrl)
    }
  }
  return result
}

// ---------------------------------------------------------------------
// Avatares (bucket privado: só a própria pessoa e quem divide desafio com
// ela conseguem gerar o link). O perfil guarda o CAMINHO no Storage
// ({usuário}/avatar-{data}.jpg); fotos de fora (conta Google) ficam com a URL.
// ---------------------------------------------------------------------
const AVATAR_BUCKET = 'avatars'

/** URL antiga, de quando o bucket era público: ".../object/public/avatars/{caminho}". */
const LEGACY_AVATAR_MARKER = `/object/public/${AVATAR_BUCKET}/`

/**
 * Caminho no bucket de avatares, ou null se a foto não é nossa (Google,
 * prévia local blob:/data:). Aceita também a URL pública antiga.
 */
export function avatarStoragePath(value: string | null | undefined): string | null {
  if (!value) return null
  if (value.includes(LEGACY_AVATAR_MARKER)) {
    return decodeURIComponent(value.split(LEGACY_AVATAR_MARKER)[1]?.split('?')[0] ?? '') || null
  }
  return /^(https?:|blob:|data:)/.test(value) ? null : value
}

const avatarUrlCache = new Map<string, { url: string; expiresAt: number }>()

/**
 * Link temporário (1 h) para a foto de perfil, guardado em memória. Se o
 * banco ainda não tiver a migration que fecha o bucket, a policy antiga só
 * deixa assinar a própria foto: aí cai na URL pública, que ainda funciona.
 */
export async function getAvatarUrl(path: string): Promise<string> {
  const now = Date.now()
  const cached = avatarUrlCache.get(path)
  if (cached && cached.expiresAt - now > 5 * 60 * 1000) return cached.url

  const { data, error } = await supabase.storage.from(AVATAR_BUCKET).createSignedUrl(path, SIGNED_URL_TTL_SECONDS)
  if (error || !data?.signedUrl) return supabase.storage.from(AVATAR_BUCKET).getPublicUrl(path).data.publicUrl
  avatarUrlCache.set(path, { url: data.signedUrl, expiresAt: now + SIGNED_URL_TTL_SECONDS * 1000 })
  return data.signedUrl
}

/**
 * Envia a nova foto de perfil e devolve o caminho no Storage (é o que vai
 * para profiles.avatar_url). Cada envio usa um nome novo para o navegador
 * não continuar mostrando a foto antiga do cache.
 */
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const path = `${userId}/avatar-${Date.now()}.jpg`
  const { error } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, {
    contentType: 'image/jpeg',
    // O nome nunca se repete, então o navegador pode guardar a foto por 1 ano.
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw new AppError('Não foi possível enviar a foto. Verifique sua conexão e tente de novo.')
  return path
}

/**
 * Apaga a foto anterior (melhor esforço: se falhar, só sobra um arquivo
 * pequeno no Storage). Ignora fotos que não são do nosso bucket, como a da
 * conta Google.
 */
export async function removeAvatar(value: string | null): Promise<void> {
  const path = avatarStoragePath(value)
  if (path) await supabase.storage.from(AVATAR_BUCKET).remove([path])
}
