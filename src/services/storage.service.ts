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
// URLs assinadas (os buckets são privados: cada foto precisa de um link
// temporário). Os links ficam na memória para que, ao recarregar o Feed, as
// mesmas fotos não sejam baixadas de novo pelo navegador.
// ---------------------------------------------------------------------
const SIGNED_URL_TTL_SECONDS = 60 * 60 // 1 hora
/** Renova com 5 min de folga para o link não expirar com a tela aberta. */
const RENEW_BEFORE_MS = 5 * 60 * 1000
/** Chave: "bucket/caminho". */
const signedUrls = new Map<string, { url: string; expiresAt: number }>()

/** Devolve um mapa caminho → URL, pedindo ao Supabase só as que faltam (numa chamada só). */
async function getSignedUrls(bucket: string, paths: string[]): Promise<Map<string, string>> {
  const now = Date.now()
  const result = new Map<string, string>()
  const missing: string[] = []

  for (const path of new Set(paths)) {
    const known = signedUrls.get(`${bucket}/${path}`)
    if (known && known.expiresAt - now > RENEW_BEFORE_MS) result.set(path, known.url)
    else missing.push(path)
  }

  if (missing.length > 0) {
    const { data, error } = await supabase.storage.from(bucket).createSignedUrls(missing, SIGNED_URL_TTL_SECONDS)
    if (error) throw error
    for (const item of data) {
      if (!item.path || !item.signedUrl) continue
      signedUrls.set(`${bucket}/${item.path}`, { url: item.signedUrl, expiresAt: now + SIGNED_URL_TTL_SECONDS * 1000 })
      result.set(item.path, item.signedUrl)
    }
  }
  return result
}

/** Ao sair da conta: esquece os links das fotos. */
export function clearSignedUrls(): void {
  signedUrls.clear()
}

/** Links das fotos de check-in (caminho → URL). */
export function getSignedPhotoUrls(paths: string[]): Promise<Map<string, string>> {
  return getSignedUrls(CHECKIN_BUCKET, paths)
}

// ---------------------------------------------------------------------
// Avatares (bucket privado: só a própria pessoa e quem divide desafio com
// ela conseguem gerar o link). O perfil guarda o CAMINHO no Storage
// ({usuário}/avatar-{data}.jpg); fotos de fora (conta Google) ficam com a URL.
// ---------------------------------------------------------------------
const AVATAR_BUCKET = 'avatars'

/** Caminho no bucket de avatares, ou null se a foto não é nossa (Google, prévia local blob:/data:). */
export function avatarStoragePath(value: string | null | undefined): string | null {
  return !value || /^(https?:|blob:|data:)/.test(value) ? null : value
}

/** Link temporário (1 h) para a foto de perfil; null se ela não existe mais. */
export async function getAvatarUrl(path: string): Promise<string | null> {
  return (await getSignedUrls(AVATAR_BUCKET, [path])).get(path) ?? null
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
