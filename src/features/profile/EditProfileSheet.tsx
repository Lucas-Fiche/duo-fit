import { useState } from 'react'
import { Button, Sheet } from '@/components/ui'
import type { PartnerColor, Profile } from '@/types/domain'
import { ChangePasswordForm } from './ChangePasswordForm'
import { EditProfileForm } from './EditProfileForm'
import { useChangePassword } from './useChangePassword'
import { useEditProfileForm } from './useEditProfileForm'

type Props = { profile: Profile; color: PartnerColor; onClose: () => void }

const PROFILE_FORM_ID = 'edit-profile-form'
const PASSWORD_FORM_ID = 'change-password-form'

/** Modal "Editar Perfil", em duas telas: nome e foto, e a sub-tela da senha. */
export function EditProfileSheet({ profile, color, onClose }: Props) {
  const [view, setView] = useState<'profile' | 'password'>('profile')
  const profileForm = useEditProfileForm(profile, onClose)
  const passwordForm = useChangePassword({ onSaved: () => setView('profile') })

  if (view === 'password') {
    return (
      <Sheet
        title={passwordForm.hasPassword ? 'Alterar senha' : 'Criar uma senha'}
        variant="center"
        titleBar
        onBack={() => {
          // A senha digitada não fica guardada ao sair da tela.
          passwordForm.reset()
          setView('profile')
        }}
        onClose={onClose}
        footer={
          <Button type="submit" form={PASSWORD_FORM_ID} fullWidth isLoading={passwordForm.isPending}>
            {passwordForm.hasPassword ? 'Atualizar senha' : 'Criar senha'}
          </Button>
        }
      >
        <ChangePasswordForm id={PASSWORD_FORM_ID} form={passwordForm} />
      </Sheet>
    )
  }

  // Mesmo <Sheet> nas duas telas (mesma posição): o modal troca o conteúdo sem fechar e abrir de novo.
  return (
    <Sheet
      title="Editar Perfil"
      variant="center"
      titleBar
      onClose={onClose}
      footer={
        <Button
          type="submit"
          form={PROFILE_FORM_ID}
          fullWidth
          isLoading={profileForm.isPending}
          disabled={!profileForm.canSave}
        >
          Salvar alterações
        </Button>
      }
    >
      <EditProfileForm
        id={PROFILE_FORM_ID}
        form={profileForm}
        color={color}
        onOpenPassword={() => setView('password')}
      />
    </Sheet>
  )
}
