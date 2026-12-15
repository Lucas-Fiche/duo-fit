import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRequiredUser } from '@/contexts/AuthContext'
import { compressImage } from '@/lib/image'
import { queryKeys } from '@/lib/queryKeys'
import { getMyWeight, saveMyWeight } from '@/services/privateProfile.service'
import { getProfile, updateProfile, type ProfilePatch } from '@/services/profiles.service'
import { removeAvatarByUrl, uploadAvatar } from '@/services/storage.service'
import type { Profile } from '@/types/domain'

/** Perfil do usuário logado (nome, avatar, preferências). */
export function useMyProfile() {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.profile(user.id),
    queryFn: () => getProfile(user.id),
  })
}

/** Peso do usuário logado (privado, usado só para sugerir a meta de água). */
export function useMyWeight() {
  const user = useRequiredUser()
  return useQuery({
    queryKey: queryKeys.myWeight(user.id),
    queryFn: () => getMyWeight(user.id),
  })
}

/**
 * Altera o perfil com atualização otimista: o interruptor muda na hora e,
 * se o banco recusar, volta ao valor anterior.
 */
export function useUpdateProfile() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()
  const key = queryKeys.profile(user.id)

  return useMutation({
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
      void queryClient.invalidateQueries({ queryKey: key })
      // O desafio atual traz o perfil dos dois (nome, foto, "permitir cutucadas").
      void queryClient.invalidateQueries({ queryKey: queryKeys.currentChallenge(user.id) })
    },
  })
}

type EditProfileInput = {
  displayName: string
  avatarFile: File | null
  previousAvatarUrl: string | null
  /** undefined = meta não mudou. */
  waterGoalMl?: number
  /** undefined = peso não mudou (não grava nada na tabela privada). */
  weightKg?: number | null
}

/** "Editar perfil": nome, meta de água, peso (privado) e, opcionalmente, nova foto. */
export function useEditProfile() {
  const user = useRequiredUser()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ displayName, avatarFile, previousAvatarUrl, waterGoalMl, weightKg }: EditProfileInput) => {
      if (weightKg !== undefined) await saveMyWeight(user.id, weightKg)
      const patch: ProfilePatch = { display_name: displayName }
      // Só grava a meta se mudou (o nome continua salvando mesmo se a migration da água atrasar).
      if (waterGoalMl !== undefined) patch.water_goal_ml = waterGoalMl
      if (avatarFile) {
        const compressed = await compressImage(avatarFile, { maxSizeMB: 0.06, maxWidthOrHeight: 256 })
        patch.avatar_url = await uploadAvatar(user.id, compressed)
      }
      await updateProfile(user.id, patch)
      // Só apaga a foto antiga depois que a nova já está salva no perfil.
      if (avatarFile) await removeAvatarByUrl(previousAvatarUrl).catch(() => undefined)
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.profile(user.id) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.myWeight(user.id) })
      void queryClient.invalidateQueries({ queryKey: queryKeys.currentChallenge(user.id) })
    },
  })
}
