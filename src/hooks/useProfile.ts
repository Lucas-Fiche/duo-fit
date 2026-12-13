import { useQuery } from '@tanstack/react-query'
import { useRequiredUser } from '@/contexts/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import { getProfile } from '@/services/profiles.service'

/** Perfil do usuário logado (nome, avatar, preferências). */
export function useMyProfile() {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.profile(user.id),
    queryFn: () => getProfile(user.id),
  })
}
