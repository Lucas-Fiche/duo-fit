import { Camera, ChevronRight, KeyRound, Lock } from 'lucide-react'
import type { ReactNode } from 'react'
import { Avatar, ErrorMessage, TextField } from '@/components/ui'
import { useRequiredUser } from '@/contexts/AuthContext'
import { getErrorMessage } from '@/lib/errors'
import { NAME_MAX } from '@/lib/formValidation'
import { hasGoogleLogin, hasPasswordLogin } from '@/services/auth.service'
import type { PartnerColor } from '@/types/domain'
import type { useEditProfileForm } from './useEditProfileForm'

type Props = {
  id: string
  form: ReturnType<typeof useEditProfileForm>
  color: PartnerColor
  onOpenPassword: () => void
}

/** Tela principal do Editar Perfil: foto, dados da conta e segurança. O botão de salvar fica no rodapé do modal (`form={id}`). */
export function EditProfileForm({ id, form, color, onOpenPassword }: Props) {
  const user = useRequiredUser()
  const hasPassword = hasPasswordLogin(user)

  return (
    <form id={id} noValidate onSubmit={form.handleSubmit} className="flex flex-col gap-6">
      <label className="flex cursor-pointer flex-col items-center gap-2 self-center rounded-2xl has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary">
        <span className="relative">
          <Avatar name={form.avatarName} src={form.avatarSrc} color={color} size="xl" />
          <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-4 border-white bg-coral text-white">
            <Camera className="size-4" aria-hidden />
          </span>
        </span>
        <span className="font-display text-label-lg font-extrabold text-primary">Trocar foto</span>
        <input type="file" accept="image/*" className="sr-only" onChange={form.pickPhoto} />
      </label>

      <FormSection title="Dados da conta">
        <TextField
          label="Nome de exibição"
          value={form.name}
          maxLength={NAME_MAX}
          autoComplete="nickname"
          onChange={(event) => form.setName(event.target.value)}
          hint="Como você aparece nos desafios."
          error={form.nameError}
        />
        <TextField
          label="E-mail"
          type="email"
          value={user.email ?? ''}
          readOnly
          className="cursor-default truncate text-on-surface-variant focus:border-stroke focus:bg-surface-container-low"
          hint={
            hasGoogleLogin(user) ? 'Vinculado ao login com Google.' : 'Alteração indisponível · Login com e-mail.'
          }
          trailing={<Lock className="size-4" aria-hidden />}
        />
      </FormSection>

      <FormSection title="Segurança">
        <button
          type="button"
          onClick={onOpenPassword}
          className="press-3d flex w-full items-center gap-3 rounded-2xl border-2 border-stroke bg-surface-container-lowest px-4 py-3.5 text-left [--press-depth:2px]"
        >
          <KeyRound className="size-5 shrink-0 text-on-surface-variant" aria-hidden />
          <span className="flex-1 font-display text-title-md tracking-tight text-on-surface">
            {hasPassword ? 'Alterar senha' : 'Criar uma senha'}
          </span>
          <ChevronRight className="size-5 shrink-0 text-on-surface-variant" aria-hidden />
        </button>
      </FormSection>

      <ErrorMessage message={form.error ? getErrorMessage(form.error) : null} />
    </form>
  )
}

/** Grupo de campos com um título pequeno em caixa alta. */
function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-3">
      <h3 className="text-[11px] leading-4 font-bold tracking-wider text-on-surface-variant uppercase">{title}</h3>
      {children}
    </section>
  )
}
