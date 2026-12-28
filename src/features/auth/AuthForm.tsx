import { useState, type FormEvent } from 'react'
import { Button, ErrorMessage, TextField } from '@/components/ui'
import { useFieldValidation } from '@/hooks/useFieldValidation'
import { getErrorMessage } from '@/lib/errors'
import {
  currentPasswordError,
  emailError,
  MIN_PASSWORD_LENGTH,
  NAME_MAX,
  nameError,
  newPasswordError,
  PASSWORD_HINT,
} from '@/lib/formValidation'
import { signInWithEmail, signUpWithEmail } from '@/services/auth.service'
import { EmailSentNotice } from './EmailSentNotice'
import { ForgotPasswordForm } from './ForgotPasswordForm'

export type AuthMode = 'signin' | 'signup'

type AuthFormProps = {
  mode: AuthMode
  /** Erro vindo de fora (ex.: botão do Google). */
  externalError: string | null
}

/** Formulário de e-mail/senha que serve tanto para entrar quanto para criar conta. */
export function AuthForm({ mode, externalError }: AuthFormProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(null)
  const [forgotPassword, setForgotPassword] = useState(false)

  const isSignUp = mode === 'signup'

  // Mensagens nossas, embaixo de cada campo (o balão nativo vem em inglês ou nem aparece no app instalado).
  const validation = useFieldValidation(
    () => ({
      name: isSignUp ? nameError(name) : undefined,
      email: emailError(email),
      password: isSignUp ? newPasswordError(password) : currentPasswordError(password),
    }),
    { name: 'auth-name', email: 'auth-email', password: 'auth-password' },
  )
  const fieldErrors = validation.errors

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!validation.check()) return
    setError(null)
    setIsSubmitting(true)
    try {
      if (isSignUp) {
        const { needsConfirmation } = await signUpWithEmail(name.trim(), email.trim(), password)
        if (needsConfirmation) setConfirmationSentTo(email.trim())
        // Sem confirmação obrigatória, a sessão já existe e o guard redireciona.
      } else {
        await signInWithEmail(email.trim(), password)
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  if (forgotPassword) {
    return <ForgotPasswordForm initialEmail={email} onBack={() => setForgotPassword(false)} />
  }

  if (confirmationSentTo) {
    return (
      <EmailSentNotice>
        Enviamos um link de confirmação para <strong className="text-on-surface">{confirmationSentTo}</strong>. Depois é
        só voltar aqui e entrar.
      </EmailSentNotice>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      {isSignUp && (
        <TextField
          id="auth-name"
          label="Seu nome"
          placeholder="Como seu parceiro vai te ver"
          autoComplete="given-name"
          required
          maxLength={NAME_MAX}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name}
        />
      )}
      <TextField
        id="auth-email"
        label="E-mail"
        type="email"
        placeholder="voce@email.com"
        autoComplete="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={fieldErrors.email}
      />
      <TextField
        id="auth-password"
        label="Senha"
        type="password"
        placeholder={isSignUp ? `Mínimo de ${MIN_PASSWORD_LENGTH} caracteres` : 'Sua senha'}
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        hint={isSignUp ? PASSWORD_HINT : undefined}
        error={fieldErrors.password}
      />
      {!isSignUp && (
        <button
          type="button"
          onClick={() => setForgotPassword(true)}
          className="-mt-2 self-end font-display text-label-lg font-extrabold text-primary hover:underline"
        >
          Esqueci minha senha
        </button>
      )}

      <ErrorMessage message={error ?? externalError} />

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        {isSignUp ? 'Criar conta' : 'Entrar'}
      </Button>
    </form>
  )
}
