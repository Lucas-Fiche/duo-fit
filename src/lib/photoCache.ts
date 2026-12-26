/**
 * Cache das fotos do Supabase no aparelho (fotos do Feed e de perfil).
 *
 * Compartilhado entre o service worker (que guarda) e o app (que apaga ao
 * sair da conta). Sem imports de propósito: o service worker também usa.
 */

/** Nome do cache no Cache Storage do navegador. */
export const PHOTO_CACHE_NAME = 'duofit-fotos'

/** Fotos do Feed e de perfil (buckets privados, link assinado; public/avatars = URLs antigas). */
const PHOTO_PATH = /^\/storage\/v1\/object\/(sign\/(checkin-photos|avatars)|public\/avatars)\//

export function isStoragePhotoUrl(url: URL): boolean {
  return PHOTO_PATH.test(url.pathname)
}

/**
 * Chave do cache = endereço SEM a query string. O link assinado do Supabase
 * traz um token que muda a cada pedido (?token=...); sem tirar o token, a
 * mesma foto seria baixada de novo a cada vez que o app abre.
 */
export function photoCacheKey(url: string): string {
  const key = new URL(url)
  key.search = ''
  return key.href
}

/** Esquece uma foto guardada neste aparelho (ex.: check-in removido). */
export async function forgetCachedPhoto(url: string): Promise<void> {
  if (!('caches' in globalThis)) return
  const cache = await caches.open(PHOTO_CACHE_NAME)
  await cache.delete(photoCacheKey(url))
}

/** Apaga as fotos guardadas (ao sair da conta, para não ficarem no aparelho). */
export async function clearPhotoCache(): Promise<void> {
  if ('caches' in globalThis) await caches.delete(PHOTO_CACHE_NAME)
}

/**
 * A foto é do nosso Storage? Essas vão com crossOrigin="anonymous" (o
 * Supabase responde com CORS e o service worker pode guardá-las). Fotos de
 * fora, como a da conta Google, ficam sem: não sabemos se aceitam CORS.
 */
export function isStoragePhotoSrc(src: string): boolean {
  try {
    return isStoragePhotoUrl(new URL(src, 'https://x.invalid'))
  } catch {
    return false
  }
}
