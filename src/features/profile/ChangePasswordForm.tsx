import { CircleCheck } from 'lucide-react'
import { ErrorMessage, PasswordField } from '@/components/ui'
import { cn } from '@/lib/cn'
import { getErrorMessage } from '@/lib/errors'
import { MIN_PASSWORD_LENGTH, PASSWORD_HINT } from '@/lib/formValidation'
import { PASSWORD_FIELD_IDS, type useChangePassword } from './useChangePassword'

type Props = { id: string; form: ReturnType<typeof useChangePassword> }

/** Sub-tela "Alterar senha" do Editar Perfil. O botão de enviar fica no rodapé do modal (`form={id}`). */
export function ChangePasswordForm({ id, form }: Props) {
  const { values, errors, setValue } = form
  const longEnough = values.password.length >= MIN_PASSWORD_LENGTH

  return (
    <form id={id} noValidate onSubmit={form.handleSubmit} className="flex flex-col gap-4">
      {!form.hasPassword && (
        <p className="text-body-md text-on-surface-variant">
          Sua conta entra com o Google. Crie uma senha para entrar também com e-mail e senha.
        </p>
      )}
      {/* Ajuda o gerenciador de senhas a saber de qual conta é a senha. */}
      <input type="email" autoComplete="username" value={form.email} readOnly hidden />
      {form.hasPassword && (
        <PasswordField
          id={PASSWORD_FIELD_IDS.current}
          label="Senha atual"
          placeholder="Digite sua senha atual"
          autoComplete="current-password"
          required
          value={values.current}
          onChange={(event) => setValue('current', event.target.value)}
          error={errors.current}
        />
      )}
      <PasswordField
        id={PASSWORD_FIELD_IDS.password}
        label="Nova senha"
        placeholder={`Mínimo de ${MIN_PASSWORD_LENGTH} caracteres`}
        autoComplete="new-password"
        required
        value={values.password}
        onChange={(event) => setValue('password', event.target.value)}
        error={errors.password}
      />
      <PasswordField
        id={PASSWORD_FIELD_IDS.confirmation}
        label="Confirmar nova senha"
        placeholder="Repita a nova senha"
        autoComplete="new-password"
        required
        value={values.confirmation}
        onChange={(event) => setValue('confirmation', event.target.value)}
        error={errors.confirmation}
      />
      <p
        className={cn(
          'flex items-center gap-1.5 text-body-sm transition-colors',
          longEnough ? 'text-success' : 'text-on-surface-variant',
        )}
      >
        <CircleCheck className="size-4 shrink-0" aria-hidden /> {PASSWORD_HINT}
      </p>
      <ErrorMessage message={form.error ? getErrorMessage(form.error) : null} />
    </form>
  )
}
