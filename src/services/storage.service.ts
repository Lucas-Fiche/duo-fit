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
