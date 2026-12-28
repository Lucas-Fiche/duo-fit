import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useEditProfile } from '@/hooks/useProfile'
import { nameError } from '@/lib/formValidation'
import { showToast } from '@/lib/toast'
import type { Profile } from '@/types/domain'

/** Nome e foto do Editar Perfil. Fica fora da tela para a edição não se perder ao ir em "Alterar senha" e voltar. */
export function useEditProfileForm(profile: Profile, onSaved: () => void) {
  const [name, setName] = useState(profile.display_name)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const previewRef = useRef<string | null>(null)
  // Trava síncrona contra duplo toque: isPending só muda na próxima renderização.
  const savingRef = useRef(false)
  const editProfile = useEditProfile()

  const trimmed = name.trim()
  const error = nameError(name)
  const hasChanges = trimmed !== profile.display_name || file !== null

  // Libera a URL da prévia ao fechar o modal.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    [],
  )

  function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = URL.createObjectURL(selected)
    setPreviewUrl(previewRef.current)
    setFile(selected)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (error || !hasChanges || savingRef.current) return
    savingRef.current = true
    editProfile.mutate(
      { displayName: trimmed, avatarFile: file, previousAvatarUrl: profile.avatar_url },
      {
        onSuccess: () => {
          onSaved()
          showToast('Perfil atualizado')
        },
        onSettled: () => {
          savingRef.current = false
        },
      },
    )
  }

  return {
    name,
    setName,
    nameError: error,
    /** Nome para as iniciais do avatar enquanto o campo está vazio. */
    avatarName: trimmed || profile.display_name,
    avatarSrc: previewUrl ?? profile.avatar_url,
    pickPhoto,
    canSave: hasChanges && !error,
    isPending: editProfile.isPending,
    error: editProfile.error,
    handleSubmit,
  }
}
