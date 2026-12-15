import { Camera } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Mascot } from '@/components/brand/Mascot'
import { Avatar, Button, ErrorMessage, Sheet, TextField } from '@/components/ui'
import { DEFAULT_WATER_GOAL_ML, parseWeight } from '@/constants/water'
import { useEditProfile, useMyWeight } from '@/hooks/useProfile'
import { getErrorMessage } from '@/lib/errors'
import type { PartnerColor, Profile } from '@/types/domain'
import { ChangePasswordSection } from './ChangePasswordSection'
import { WaterGoalSection } from './WaterGoalSection'

type EditProfileSheetProps = { profile: Profile; color: PartnerColor; onClose: () => void }

/** Folha "Editar perfil": nome, foto, meta de água (com peso privado) e, à parte, a senha. */
export function EditProfileSheet({ profile, color, onClose }: EditProfileSheetProps) {
  const [name, setName] = useState(profile.display_name)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const previewRef = useRef<string | null>(null)
  const [goalMl, setGoalMl] = useState(profile.water_goal_ml ?? DEFAULT_WATER_GOAL_ML)
  // null = peso ainda não editado: mostra o salvo (que chega depois, da tabela privada).
  const [weightDraft, setWeightDraft] = useState<string | null>(null)
  const myWeight = useMyWeight()
  const editProfile = useEditProfile()

  const savedWeight = myWeight.data
  const weightText = weightDraft ?? (savedWeight == null ? '' : savedWeight.toLocaleString('pt-BR'))
  const weightInvalid = weightDraft !== null && weightDraft.trim() !== '' && parseWeight(weightDraft) === null

  const trimmed = name.trim()
  const nameError = trimmed.length < 2 ? 'Use pelo menos 2 letras' : trimmed.length > 40 ? 'Máximo de 40 letras' : null

  // Libera a URL da prévia ao fechar a folha.
  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    [],
  )

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    if (!selected) return
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = URL.createObjectURL(selected)
    setPreviewUrl(previewRef.current)
    setFile(selected)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (nameError || weightInvalid) return
    // Só grava o peso se ele foi editado e mudou (campo vazio apaga o peso salvo).
    const nextWeight = weightDraft === null ? undefined : parseWeight(weightDraft)
    editProfile.mutate(
      {
        displayName: trimmed,
        avatarFile: file,
        previousAvatarUrl: profile.avatar_url,
        waterGoalMl: goalMl === profile.water_goal_ml ? undefined : goalMl,
        weightKg: nextWeight === (savedWeight ?? null) ? undefined : nextWeight,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Sheet
      hero={<Mascot pose="edit-profile" className="w-36" />}
      title="Editar Perfil"
      description="Deixe seu perfil com a sua cara!"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex cursor-pointer flex-col items-center gap-2 self-center">
          <span className="relative">
            <Avatar
              name={trimmed || profile.display_name}
              src={previewUrl ?? profile.avatar_url}
              color={color}
              size="xl"
            />
            <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-4 border-white bg-coral text-white">
              <Camera className="size-4" aria-hidden />
            </span>
          </span>
          <span className="font-display text-label-lg font-extrabold text-primary">Trocar foto</span>
          <input type="file" accept="image/*" className="sr-only" onChange={handleFile} />
        </label>

        <TextField
          label="Nome de exibição"
          value={name}
          maxLength={40}
          autoComplete="nickname"
          onChange={(event) => setName(event.target.value)}
          error={nameError ?? undefined}
        />

        <WaterGoalSection
          goalMl={goalMl}
          onGoalChange={setGoalMl}
          weightText={weightText}
          onWeightTextChange={setWeightDraft}
        />

        <ErrorMessage message={editProfile.error ? getErrorMessage(editProfile.error) : null} />

        <div className="flex gap-3">
          <Button variant="tonal" className="flex-1" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" className="flex-1" isLoading={editProfile.isPending} disabled={Boolean(nameError) || weightInvalid}>
            Salvar
          </Button>
        </div>
      </form>

      {/* Fora do form acima: a senha tem o próprio formulário e botão. */}
      <ChangePasswordSection />
    </Sheet>
  )
}
