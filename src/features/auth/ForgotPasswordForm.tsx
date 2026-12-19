import { MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { useFieldValidation } from '@/hooks/useFieldValidation'
import { getErrorMessage } from '@/lib/errors'
import { emailError } from '@/lib/formValidation'
import { sendPasswordReset } from '@/services/auth.service'

type Props = {
  initialEmail: string
  onBack: () => void
}

/** "Esqueci minha senha": pede o e-mail e manda o link de redefinição. */
export function ForgotPasswordForm({ initialEmail, onBack }: Props) {
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const validation = useFieldValidation(() => ({ email: emailError(email) }), { email: 'forgot-email' })

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validation.check()) return
    setError(null)
    setIsSubmitting(true)
    try {
      await sendPasswordReset(email.trim())
      setSentTo(email.trim())
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <div className="flex flex-col items-center gap-2 py-4 text-center">
        <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-success-container text-success">
          <MailCheck className="size-7" aria-hidden />
        </span>
        <p className="font-display text-headline-md tracking-tight">Confira seu e-mail</p>
        <p className="text-body-md text-on-surface-variant">
          Se existir uma conta com <strong className="text-on-surface">{sentTo}</strong>, você vai receber um link para
          criar uma senha nova. Abra o link neste mesmo aparelho.
        </p>
        <Button variant="ghost" onClick={onBack}>
          Voltar para o login
        </Button>
      </div>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <p className="font-display text-headline-md tracking-tight">Esqueceu a senha?</p>
        <p className="text-body-sm text-on-surface-variant">
          Informe o e-mail da sua conta e enviaremos um link para você criar uma senha nova.
        </p>
      </div>
      <TextField
        id="forgot-email"
        label="E-mail"
        type="email"
        placeholder="voce@email.com"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={validation.errors.email}
      />
      <ErrorMessage message={error} />
      <div className="flex flex-col gap-2">
        <Button type="submit" fullWidth isLoading={isSubmitting}>
          Enviar link
        </Button>
        <Button type="button" variant="ghost" fullWidth disabled={isSubmitting} onClick={onBack}>
          Voltar para o login
        </Button>
      </div>
    </form>
  )
}
