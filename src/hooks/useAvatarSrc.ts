import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { avatarStoragePath, getAvatarUrl } from '@/services/storage.service'

/** O link assinado vale 1 h: renova antes disso. */
const AVATAR_URL_STALE_MS = 50 * 60 * 1000

/**
 * Endereço exibível de uma foto de perfil. Foto do nosso bucket (privado)
 * vira um link temporário; foto de fora (Google, prévia local) passa direto.
 * Enquanto o link não chega, devolve null e o Avatar mostra as iniciais.
 */
export function useAvatarSrc(value: string | null | undefined): string | null {
  const path = avatarStoragePath(value)
  const { data } = useQuery({
    queryKey: queryKeys.avatarUrl(path ?? ''),
    queryFn: () => getAvatarUrl(path as string),
    enabled: path !== null,
    staleTime: AVATAR_URL_STALE_MS,
    gcTime: AVATAR_URL_STALE_MS,
  })
  if (path === null) return value ?? null
  return data ?? null
}
