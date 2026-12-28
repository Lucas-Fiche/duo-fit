import { type QueryClient, queryOptions, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRequiredUser } from '@/contexts/AuthContext'
import { compressImage } from '@/lib/image'
import { queryKeys } from '@/lib/queryKeys'
import { getProfile, updateProfile, type ProfilePatch } from '@/services/profiles.service'
import { removeAvatar, uploadAvatar } from '@/services/storage.service'
import type { ChallengeDetails, Profile } from '@/types/domain'

/** Opções da consulta do meu perfil (usadas também no pré-carregamento das abas). */
export function myProfileQuery(queryClient: QueryClient, userId: string) {
  return queryOptions({
    queryKey: queryKeys.profile(userId),
    queryFn: () => getProfile(userId),
    // Os desafios em andamento já trazem o meu perfil completo: o Perfil abre na hora
    // com ele e confere no banco em segundo plano, se estiver velho.
    initialData: () =>
      queryClient
        .getQueryData<ChallengeDetails[]>(queryKeys.ongoingChallenges(userId))?.[0]
        ?.members.find((member) => member.user_id === userId)?.profile,
    initialDataUpdatedAt: () => queryClient.getQueryState(queryKeys.ongoingChallenges(userId))?.dataUpdatedAt,
  })
}

/** Perfil do usuário logado (nome, avatar, preferências). */
export function useMyProfile() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  return useQuery(myProfileQuery(queryClient, user.id))
}

/**
 * Altera o perfil com atualização otimista: o interruptor muda na hora e,
 * se o banco recusar, volta ao valor anterior.
 */
export function useUpdateProfile() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const key = queryKeys.profile(user.id)
  const mutationKey = ['update-profile', user.id]

  return useMutation({
    mutationKey,
    mutationFn: (patch: ProfilePatch) => updateProfile(user.id, patch),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<Profile>(key)
      if (previous) queryClient.setQueryData<Profile>(key, { ...previous, ...patch })
      return { previous }
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
    },
    onSettled: () => {
      // Dois interruptores seguidos: recarrega só no último. Antes, o banco ainda não teria o segundo e ele voltaria.
      if (queryClient.isMutating({ mutationKey }) > 1) return
      void queryClient.invalidateQueries({ queryKey: key })
      // Os desafios em andamento trazem o perfil dos dois (nome, foto, "permitir cutucadas").
      void queryClient.invalidateQueries({ queryKey: queryKeys.ongoingChallenges(user.id) })
    },
  })
}

type EditProfileInput = { displayName: string; avatarFile: File | null; previousAvatarUrl: string | null }

/** "Editar perfil": nome e, opcionalmente, nova foto. */
export function useEditProfile() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ displayName, avatarFile, previousAvatarUrl }: EditProfileInput) => {
      const patch: ProfilePatch = { display_name: displayName }
      if (avatarFile) {
        const compressed = await compressImage(avatarFile, { maxSizeMB: 0.06, maxWidthOrHeight: 256 })
        patch.avatar_url = await uploadAvatar(user.id, compressed)
      }
      await updateProfile(user.id, patch)
      // Só apaga a foto antiga depois que a nova já está salva no perfil.
      if (avatarFile) await removeAvatar(previousAvatarUrl).catch(() => undefined)
      return patch
    },
    onSuccess: (patch) => {
      // Nome e foto novos na tela na hora; em seguida o banco confirma.
      queryClient.setQueryData<Profile>(queryKeys.profile(user.id), (old) => old && { ...old, ...patch })
      queryClient.setQueryData<ChallengeDetails[]>(queryKeys.ongoingChallenges(user.id), (challenges) =>
        challenges?.map((challenge) => ({
          ...challenge,
          members: challenge.members.map((member) =>
            member.user_id === user.id ? { ...member, profile: { ...member.profile, ...patch } } : member,
          ),
        })),
      )
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile(user.id) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.ongoingChallenges(user.id) })
    },
  })
}
